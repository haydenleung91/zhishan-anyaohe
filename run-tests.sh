#!/bin/bash
# 行晒兩個版本嘅所有測試。唔使安裝任何嘢，用 macOS 內置嘅 JavaScript 引擎。
cd "$(dirname "$0")" || exit 1
JSC=/System/Library/Frameworks/JavaScriptCore.framework/Versions/Current/Helpers/jsc
bad=0
for f in index.html gemini/index.html; do
  for t in buttons change-time change-schedule reminders food english upgrade ai-errors; do
    out=$("$JSC" tests/$t.js -- "$f" 2>&1); echo "$out"
    echo "$out" | grep -q '，0 個失敗' || bad=1
  done
done
echo; [ $bad = 0 ] && echo "全部通過 ✅" || echo "有測試失敗 ❌"
exit $bad
