# 數藥仔

用手機鏡頭數藥丸的網頁原型，可以拍一張數，也可以即時數。影像在手機上運算，不會上傳；紀錄存在使用者自己的瀏覽器。只有按「數錯了」並送出時，才會把那張照片和正確顆數上傳到作者的雲端，用來改進辨識。

**數量請務必由人再核對一次，不要直接當作配藥或服藥的依據。**

| 檔案 | 內容 |
|---|---|
| `index.html`、`app.js` | 畫面、鏡頭、定格核對、回報、紀錄 |
| `engine.js` | 辨識引擎（WebAssembly），由 `engine-src/` 編譯 |
| `model.js` | 模型權重與調好的設定 |
| `inbox-src/` | 「數錯了」的收件程式（Google Apps Script），只收照片、不能讀取 |
| `demo.jpg` | 還沒開鏡頭時的示範畫面（電腦繪製） |
| `overpass.woff2` | 數字字型 Overpass（SIL OFL 1.1，見 `overpass-LICENSE.txt`） |

測試（顆數完全正確的比例）：44 張公開照片 93%；用真實藥丸去背照組成的托盤 75 盤 96%；電腦繪製的雙色膠囊盤，並排、密排、散放共 150 盤，99%；旁邊有氣泡紙的托盤 60 盤 92%。不處理上下重疊，請平鋪。

訓練圖大多由電腦繪製，另含少量 [icarusicarus/PillCounter](https://github.com/icarusicarus/PillCounter) 的實拍照片（MIT 授權，Copyright (c) 2021 Icarus）。

## 手機 App

`mobile/` 是 iPhone／Android 版的外殼（Expo）。`mobile/scripts/web.mjs` 會把這個網頁、模型和字型整包裝進 App，沒有網路也能數。
