/* ========== 食物判斷：紅、黃、綠、灰 ==========
   原則：綠燈只代表「查過，冇問題」。未查過一定係灰燈或者「問清楚先食」，唔可以當安全。
   改呢度之後一定要行 tests/food.js */
const fatty=f=>/炸|肥|豬雜|牛油|豬油|薯片|蛋糕|糕點|起酥|人造|煎|內臟|即食麵/.test(f.n)||f.kc>=250||(f.db&&f.db.l=="r");
/* ---------- 食物指標分級 ----------
   分界參考：嘌呤 Pennington & Spungen (2010)；GI Atkinson et al. (2008)；熱量、膽固醇 美國 FDA 營養標籤指引（每份 ≤5% 每日參考值為低、≥20% 為高；膽固醇每日參考值 300 mg；熱量每份 100 卡中等、400 卡或以上高，「低熱量」為每份 40 卡或以下）。≥300 mg 即一份已達全日參考值，列為「很高」。待藥劑師及營養師審核是否適合長者。
   痛風睇嘌呤、糖尿病睇 GI 升糖指數、心血管睇熱量同膽固醇。 */
const GRADE={pu:{n:"嘌呤",u:"mg/100g",r:"低 <50｜中 50–150｜高 >150"},gi:{n:"升糖指數 GI",u:"",r:"低 ≤55｜中 56–69｜高 ≥70"},kc:{n:"熱量",u:"kcal/份",r:"低 ≤40｜中 41–399｜高 ≥400（FDA）"},ch:{n:"膽固醇",u:"mg/100g",r:"低 <100｜高 100–299｜很高 ≥300（食物安全中心數據）"}};
// 每款食物嘅等級（草稿）：冇資料就唔填，畫面顯示「未有資料」，唔好估
const LVQ={"蒜蓉蝦":{pu:"高",gi:"低",kc:"中",ch:"高"},"白灼菜心":{pu:"低",gi:"低",kc:"低",ch:"低"},"白飯一碗":{pu:"低",gi:"高",kc:"中",ch:"低"},"煎蛋":{pu:"低",gi:"低",kc:"中",ch:"很高"},"花生醬多士":{pu:"低",gi:"中",kc:"中",ch:"低"},"紅燒豬雜":{pu:"高",gi:"低",kc:"中",ch:"很高"},"動物內臟":{pu:"高"},"魚卵":{pu:"高"},"白麵包":{gi:"高"}};
// 麩質：含小麥製品（麵包、麵條、蛋糕等）
["花生醬多士","蛋糕","糕點","烘焙品","即食麵"].forEach(n=>{const f=FOODS.find(x=>x.n==n);if(f){f.tg=[...f.tg,"gluten"];f.al=[...(f.al||[]),"麩質"]}});
[["白麵包","🍞"],["雲吞麵","🍜"],["叉燒包","🥟"]].forEach(([n,e])=>FOODS.push({n,e,cat:"穀物",tg:["gluten"],al:["麩質"]}));
FOODS.forEach(f=>f.lv=LVQ[f.n]||{});
const EFF={pu:{高:["r","會令尿酸升高，容易觸發痛風發作"],中:["y","食少少，唔好同其他高嘌呤嘢一齊食"],低:["g","對痛風影響細"]},
gi:{高:["y","食完血糖升得快，份量要減半"],中:["y","中升糖，適量食，唔好添"],低:["g","血糖升得慢，比較穩定"]},
kc:{高:["y","熱量高，食多會加重心臟同血管負擔"],中:["g","熱量中等，正常份量就得"],低:["g","熱量低"]},
ch:{很高:["r","膽固醇好高，會令血管容易塞，食少少"],高:["y","膽固醇偏高，一星期最多一兩次"],低:["g","膽固醇低"]}};
const CI={gout:["pu"],dm:["gi"],chol:["ch"],hbp:[]};
const ALG={peanut:["peanut","花生"],egg:["egg","雞蛋"],gluten:["gluten","麩質（小麥製品）"]};
const LTX={r:["🔴","紅燈","食少少"],y:["🟡","黃燈","適量食"],g:["🟢","綠燈","放心食"],e:["🟢","綠燈","應該食得"],u:["⚪","灰燈","未有資料"],n:["⚪","灰燈","冇判斷"]};
/* 過敏係紅燈都唔可以「食少少」：有致敏原就一律講「唔好食」 */
const isAlg=r=>r.alg||r.n=="致敏原"||/過敏|乳糜瀉/.test(r.n);
const algRed=a=>a.rows.some(r=>r.c=="r"&&(isAlg(r)||r.drug)); // 過敏同藥物相沖：一啖都唔好，唔會話「食少少」
const algYel=a=>a.w=="y"&&a.rows.some(r=>r.c=="y"&&isAlg(r));
const vtx=a=>algRed(a)?"唔好食":algYel(a)?"問清楚先食":LTX[a.none?"n":a.w=="g"&&a.est?"e":a.w][2];

/* ---------- 📚 資料庫配對：食物名（≥2字）喺餸名入面就算；1個字嘅別名要完全一樣 ---------- */
const NZ=s=>String(s||"").replace(/[\uff01-\uff5e]/g,c=>String.fromCharCode(c.charCodeAt(0)-65248)).toLowerCase().replace(/鷄/g,"雞").replace(/麪/g,"麵").replace(/[\s（）()／/、，,·・。.!！?？「」『』"'~～-]/g,"");
const DBT=DB.f.map(r=>[r[0],...String(r[1]||"").split("、")].map(NZ).filter(Boolean));
const DDT=DB.d.map(r=>[r[3],...String(r[4]||"").split("、")].map(NZ).filter(Boolean));
const XMT={"南瓜":["南瓜子"],"西瓜":["西瓜子"]};
const hitT=(names,terms)=>names.some(n=>terms.some(t=>t==n||(t.length>=2&&n.includes(t)&&!(XMT[t]||[]).some(x=>n.includes(x)))));
const CNM=k=>(CONDS.find(x=>x[0]==k)||[])[2]||k;
function dbRows(f,all){const names=[f.n,...(f.ing||[])].map(NZ).filter(Boolean),out=[],seen=new Set(),ord={r:0,y:1,g:2};
DB.f.forEach((r,i)=>{if(f.sf&&SUGAR.has(r[0]))return;if((all||S.conds.includes(r[2]))&&hitT(names,DBT[i])){const k=r[2]+"|"+r[0];if(!seen.has(k)){seen.add(k);out.push(r)}}});return out.sort((a,b)=>ord[a[3]]-ord[b[3]])}
function dbDrug(f){const names=[f.n,...(f.ing||[])].map(NZ).filter(Boolean),out=[];S.meds.forEach(m=>DB.d.forEach((d,i)=>{try{if(new RegExp(d[0],"i").test(m.n)&&hitT(names,DDT[i])&&!out.some(o=>o.d==d))out.push({m,d})}catch(e){}}));return out}
const dbHas=q=>{const n=[NZ(q)];return !!n[0]&&DBT.some(t=>hitT(n,t))};
/* AI 只俾數值，分級仍然由 App 按上面嘅標準計 */
const LVL={pu:v=>v<50?"低":v<=150?"中":"高",gi:v=>v<=55?"低":v<70?"中":"高",kc:v=>v<=40?"低":v<400?"中":"高",ch:v=>v<100?"低":v<300?"高":"很高"};
/* 由資料庫推算指標。「名入面有呢個字」唔代表係嗰樣嘢：蘋果批唔係蘋果。
   所以完全同名先會用「低」；淨係部分對得上，就只採用「中」或者「高」（當佢含有嗰種材料） */
const sameName=(f,T)=>{const n=NZ(f.n);return T.some(t=>t==n)};
const WORSE=["很高","高","中","低"],worse=(a,b)=>!a?b:!b?a:WORSE.indexOf(a)<WORSE.indexOf(b)?a:b;
function dbLv(f,ex){const names=[f.n,...(f.ing||[])].map(NZ).filter(Boolean),M={r:"高",y:"中",g:"低"},o={},
hit=k=>DB.f.map((r,i)=>[r,i]).filter(([r,i])=>r[2]==k&&!(f.sf&&SUGAR.has(r[0]))&&hitT(names,DBT[i])).map(([r,i])=>({r,same:sameName(f,DBT[i])})),
put=(k,L)=>{L=L.filter(x=>x.v);const e=L.filter(x=>x.same);if(e.length){o[k]=e.map(x=>x.v).reduce(worse);if(ex)ex[k]=1;return}const v=L.map(x=>x.v).filter(v=>v!="低");if(v.length)o[k]=v.reduce(worse)},
nm=(r,re,fn)=>{const m=r[5].match(re);return m?fn(+m[1]):""};
put("pu",hit("gout").map(x=>({same:x.same,v:M[x.r[3]]})));put("gi",hit("dm").map(x=>({same:x.same,v:nm(x.r,/GI (\d+)/,LVL.gi)})));put("ch",hit("chol").map(x=>({same:x.same,v:nm(x.r,/約 (\d+) 毫克/,LVL.ch)})));return o}
const SUGAR=new Set(["含糖飲品","汽水","果汁","三合一咖啡","糖果"]);
/* 內置食物：未填嘅指標由資料庫推算 */
const SFRE=/無糖|零糖|不含糖|冇糖|走甜|0\s*糖|sugar[\s-]*free|no\s+(added\s+)?sugar|unsweetened|zero\s+sugar/i;
FOODS.forEach(f=>{if(f.ai)return;const d=dbLv({n:f.n});f.lsrc=f.lsrc||{};Object.keys(d).forEach(k=>{if(!f.lv[k]){f.lv[k]=d[k];f.lsrc[k]="db"}})});
function aiFood(j){const txt=String(j.txt||"").replace(/\s+/g," ").trim().slice(0,300),nut=j.nut&&typeof j.nut=="object"?j.nut:{},sug=num(nut.sugar),sf=SFRE.test(txt+" "+(j.name||""))||(sug!=null&&sug<=0.5);
if(sf)j.ing=(Array.isArray(j.ing)?j.ing:[]).filter(x=>!SUGAR.has(String(x).trim()));const nm=String(j.name||"").trim().slice(0,20)||"未知食物",ing=(Array.isArray(j.ing)?j.ing:[]).map(x=>String(x).trim()).filter(x=>x&&DB.f.some(r=>r[0]==x)).slice(0,12),hit=FOODS.findIndex(f=>!f.ai&&NZ(f.n)==NZ(nm));if(hit>=0)return hit;
const lv={},v={};["pu","gi","kc","ch"].forEach(x=>{const n=num(j[x]);if(n!=null&&n>=0){v[x]=Math.round(n);lv[x]=LVL[x](n)}});
const al=(Array.isArray(j.al)?j.al:[]).filter(a=>ALN[a]);
const ex={},dl=dbLv({n:nm,ing,sf},ex),src={};Object.keys(dl).forEach(k=>{const w=ex[k]?dl[k]:worse(dl[k],lv[k]);if(w==dl[k]&&w!=lv[k]||ex[k]){src[k]="db";delete v[k]}lv[k]=w});
FOODS.push({n:nm,e:[...String(j.emoji||"🍽️")].slice(0,2).join(""),lv,v,lsrc:src,txt,sf:sf?1:0,nut:{sugar:sug,kcal:num(nut.kcal),sodium:num(nut.sodium)},kc:v.kc,tg:al,al:al.map(a=>ALN[a]),fat:isYes(j.fat)?1:0,dr:(Array.isArray(j.dr)?j.dr:[]).map(x=>String(x).slice(0,80)).filter(Boolean).slice(0,3),ing,ai:1});return FOODS.length-1}
/* ---------- 邊啲資料先算「查過」 ---------- */
/* 原形食物：單一材料、冇加工，本身唔含花生、蛋、小麥，天然鈉含量低（待營養師審核） */
const RAW=new Set(["白飯一碗","洋蔥","大蒜","白蘿蔔","去皮雞肉","瘦肉","三文魚","鯡魚","全脂牛奶","菠菜","香蕉","芋頭","蓮藕","黃豆","菜心","糙米","白菜","淮山","西柚","牛油果","雞蛋"].map(NZ));
/* 個名已經講明有蛋／花生，唔使等資料庫有 */
const NAMED={egg:n=>/蛋/.test(n.replace(/(無|冇|走|不含|唔含)蛋|蛋白質|蛋白粉/g,"")),peanut:n=>/花生|沙嗲|沙爹/.test(n.replace(/(無|冇|走|不含|唔含)花生/g,""))};
/* 包裝營養標籤。高鈉每 100 克多過 600 毫克、高糖多過 15 克（飲品 7.5 克）、低鈉 120 毫克或以下：食物安全中心 */
const LAB={sodium:v=>v>600?["y","高鈉","鈉高，會令血壓升高，食少少"]:v>120?["y","中等","有啲鹹，適量食"]:["g","低鈉","屬低鈉食物"],sugar:v=>v>15?["y","高糖","糖份高，份量要細"]:v>7.5?["y","中至高","有一定糖份；飲品計已經係高糖"]:null};
const knownMed=m=>DB.d.some(d=>{try{return new RegExp(d[0],"i").test(m.n)}catch(e){return false}});
const DRUGFOOD=[...new Set(DDT.flat())]; // 資料庫入面，會同某啲藥相沖嘅食物（西柚、酒精…）
function assess(f){const L=f.lv||{},rows=[],notes=[],C=S.conds,ks=C.flatMap(c=>CI[c]||[]),show=ks.length?ks:C.length?[]:["pu","gi","kc","ch"],nut=f.nut||{},raw=RAW.has(NZ(f.n)),ok={};let est=0;
const hiSug=!f.sf&&dbRows(f,1).some(r=>r[2]=="dm"&&r[6]=="WHO_SUG");
/* 1. 指標：嘌呤、GI、膽固醇 */
show.forEach(k=>{const lv=L[k],e=lv&&EFF[k][lv],db=f.lsrc&&f.lsrc[k];if(lv&&ks.length&&f.ai&&!f.dbonly&&db!="db")est=1;
rows.push({n:GRADE[k].n,lv:lv||"未有資料",c:e&&ks.length?(k=="gi"&&hiSug&&e[0]=="g"?"y":e[0]):"",t:k=="gi"&&hiSug&&lv&&lv!="高"?"屬高糖食物：GI 唔高都唔代表可以多食，份量要細":(e?e[1]:"資料庫未有呢項")+(db?"（由資料庫材料推算）":lv&&f.ai&&!f.dbonly?"（AI 估算）":"")})});
/* 2. 資料庫：呢樣嘢對呢個病有冇影響。「沒有影響」只喺完全同名嗰陣先算數 */
const R=dbRows(f).filter(r=>r[3]!="g"||sameName(f,DBT[DB.f.indexOf(r)])),per={};R.forEach(r=>{per[r[2]]=(per[r[2]]||0)+1;ok[r[2]]=1;if(per[r[2]]>2)return;
rows.push({n:"📚 "+CNM(r[2]),lv:r[4],c:r[3],t:(NZ(r[0])==NZ(f.n)?"":r[0]+"：")+r[5]+"（"+DB.s[r[6]][0]+"）",db:1,alg:ALN[r[2]]?1:0})});
/* 3. 過敏：有證據先出紅燈；冇證據就叫人問清楚，唔會出綠燈 */
Object.entries(ALG).forEach(([c,[tg,nm]])=>{if(!C.includes(c))return;const short=nm.replace(/（.*）/,""),has=R.some(r=>r[2]==c&&r[3]=="r");
if((f.tg||[]).includes(tg)||NAMED[c]&&[f.n,...(f.ing||[])].some(NAMED[c])){if(!has)rows.unshift({n:"致敏原",lv:"含"+short,c:"r",alg:1,t:`你對${nm}過敏，食咗可能有過敏反應，請唔好食`})}
else if(!ok[c])rows.unshift(raw?{n:"致敏原："+short,lv:"本身冇",c:"g",t:`原形食物，本身唔含${short}；留意醬汁、調味同交叉污染`}:{n:"致敏原："+short,lv:"未確認",c:"y",alg:1,t:`未有資料證實冇${short}。食之前睇成分表，或者問清楚餐廳`});ok[c]=1});
/* 4. 高血壓睇鈉，糖尿病睇包裝糖份 */
if(C.includes("hbp")&&nut.sodium!=null){const a=LAB.sodium(nut.sodium);rows.push({n:"鈉（包裝標籤）",lv:a[1],c:a[0],t:`每 100 克有 ${nut.sodium} 毫克：${a[2]}`});ok.hbp=1}
if(C.includes("hbp")&&!ok.hbp){if(raw){rows.push({n:"鈉",lv:"天然低",c:"g",t:"原形食物，天然鈉含量低；留意落鹽同醬汁"});ok.hbp=1}else rows.push({n:"鈉",lv:"未有資料",c:"u",t:"未知有幾鹹，睇包裝嘅「鈉」，或者叫少鹽、走汁"})}
if(C.includes("dm")&&!f.sf&&nut.sugar!=null){const a=LAB.sugar(nut.sugar);if(a)rows.push({n:"糖（包裝標籤）",lv:a[1],c:a[0],t:`每 100 克有 ${nut.sugar} 克：${a[2]}`})}
/* 5. 藥物：識嘅藥就比對；唔識嘅藥，遇到出名會相沖嘅食物就唔可以話冇事 */
dbDrug(f).forEach(({m,d})=>rows.push({n:"💊 "+m.n,lv:d[6],c:d[5],t:d[3]+"："+d[7]+"（"+DB.s[d[8]][0]+"）",db:1,drug:1}));
const um=S.meds.filter(m=>!knownMed(m));if(um.length&&hitT([f.n,...(f.ing||[])].map(NZ).filter(Boolean),DRUGFOOD))rows.push({n:"💊 "+um.map(m=>m.n).join("、"),lv:"未查過",c:"u",t:"呢類食物會同某啲藥相沖，但 app 未有呢隻藥嘅資料。食之前問藥劑師"});
(f.dr||[]).forEach(t=>notes.push(["y","🤖 AI 提示："+t]));
if((fatty(f)||f.fat)&&S.meds.some(m=>mu(m)=="控糖針"))notes.push(["y","💉 打緊控糖針：太油膩易作悶嘔吐，少食幾啖"]);
/* 6. 總結：最差嗰個話事；有一個病未查到，都唔會出綠燈 */
const unk=C.some(c=>CI[c]&&CI[c].length&&CI[c].some(k=>!L[k])&&!ok[c]),all=[...rows.map(r=>r.c),...notes.map(n=>n[0])],w=all.includes("r")?"r":all.includes("y")?"y":unk||all.includes("u")||!C.length?"u":"g";
return{w,rows,notes,est,none:w=="u"&&!C.length&&!all.includes("u"),um:um.map(m=>m.n)}}
