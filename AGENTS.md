# PokéDays

繁體中文、iPhone 優先的離線倒數與森林陪伴 PWA。保持事件自由命名、低耗電、免帳號、無廣告與付費機制。

- GitHub Pages 由相對路徑載入 index.html、style.css、app.js。無建置步驟。森林背景沿用舊版內嵌 WebP。新增圖像使用原創 SVG，保留素材來源與授權紀錄。
- app.js 的 read、update 管理 localStorage.pokedays。保留 name、start/end（毫秒）、claimed（旅程已領每日蛋）、dex（名稱陣列，重複代表數量）與未知欄位。starterUsed 跨旅程永久保留。shiny 依名稱統計異色子集。pet、petShiny 記錄家園選擇。禁止清空舊存檔或在讀取失敗時覆寫。
- 每滿 24 小時累積一顆蛋，截止於目標時間。先寫入領取與獎勵再播放動畫。支援減少動態效果與安全區。
- 靜態資源變更需升級 sw.js 的 version 並同步 assets。不要刪除其他應用快取。
- 本機執行 python -m http.server 8081，檢查舊存檔、改名、改日期、新手蛋、重載、圖鑑、日夜、離線重載及 320–430px 寬度。發布前確認 iPhone 主畫面模式。
- 透過 PR 審核，取得同意後才合併 main。
安裝 Python Playwright 並啟動上述伺服器後，以 python tests/mobile.py 執行 Chromium 回歸測試，預覽圖寫入系統暫存目錄。
