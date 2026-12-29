# 數藥仔 上架資料

識別碼 `com.asaburu.pillcounter`（上架後不能改）。類別：工具程式；次要：生產力。價格：免費。只做 iPhone，不做 iPad。

## 商店文字

- **名稱**：數藥仔：鏡頭數藥丸
- **副標題**：對準就數，不用上網
- **關鍵字**：數藥丸,膠囊,藥片,藥師,藥局,點藥,盤點,計數,顆數,相機,離線
- **宣傳文字**：鏡頭對著藥丸，數字馬上出來。全部在手機裡運算，沒有網路也能用。

**介紹**

把藥丸平鋪在桌上，鏡頭對準，顆數就會即時跳出來。

・拍照數：拍一張，馬上算出這張有幾顆
・即時數：不用拍照，鏡頭對著就一直數
・逐顆核對：每一顆都圈起來編號，兩指放大就能看清楚
・雙色膠囊、緊貼排列也能數
・設定目標顆數，直接看還差幾顆
・分批累計，數很多的時候不用自己加
・全部在手機裡運算，沒有網路也能用，不用註冊
・數錯了可以按「數錯了」回報，幫助它變得更準

使用提醒：
・一次數一種藥，平鋪不要疊起來
・底色和藥丸要分得開，白色藥丸放深色底最準
・數藥仔是輔助計數的工具，不是醫療器材，有可能數錯。請再由人核對一次，不要直接當作配藥或服藥的依據

## 網址

- 隱私權：https://whatheham-pixel.github.io/pill-counter/privacy.html
- 支援：同上

## 給審核人員的備註（英文）

No sign-in is needed. The app opens the camera at once. It has two ways to count, chosen with the buttons beside the big blue one: 即時數 (live) counts while the camera looks, 拍照數 (photo) counts one picture after the shutter button 拍照 is pressed; if the camera is not allowed it shows a built-in demo picture that is counted live. To test it, point the phone at a few pills, capsules or similar small objects lying flat; tap the blue button 定格 (freeze) to check the result, then 下一份 (next; saves the count and goes on) or 繼續數 (keep counting without saving); after a photo the same button is called 下一張. 紀錄 shows saved counts.

All counting runs on the device with a neural network that ships inside the app; it works in airplane mode. The only upload is optional: after freezing, 數錯了 (report a miscount) asks for the correct number and sends that single photo when the user taps 送出 (send).

The app only counts objects. It does not identify medicines, give dosage advice, diagnose or treat, and it tells the user to check the count by hand.

## 隱私權問卷

| 項目 | 收集？ | 用途 | 和身分連結 | 追蹤 |
| --- | --- | --- | --- | --- |
| 照片或影片 | 是，只有使用者自己回報的照片 | App 功能、分析（改進辨識） | 否 | 否 |
| 其他使用者內容 | 是，回報時填的正確顆數 | App 功能、分析（改進辨識） | 否 | 否 |
| 裝置 ID | 是，檢查更新時送給 Expo 的隨機安裝編號 | App 功能、分析 | 否 | 否 |
| 其他 | 否 | | | |

## 還缺

- [x] Apple 開發者帳號通過（12/29）
- [x] App Store Connect 建立 App（Apple ID 6853514652）；金鑰放在 GitHub Secrets，推 `testflight` 分支就會打包上傳
- [ ] 換一把新的 API 金鑰（現在這把曾貼在對話裡）
- [ ] 真的 iPhone 上測過鏡頭
- [ ] 6.9 吋 iPhone 截圖
