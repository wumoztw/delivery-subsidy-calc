# 外送專法與疊單收益精算系統

![license](https://img.shields.io/badge/license-MIT-green)
![tests](https://img.shields.io/badge/tests-59%20passing-brightgreen)
![Vue](https://img.shields.io/badge/Vue-3.5-42b883)
![Tailwind](https://img.shields.io/badge/Tailwind-3.4-38bdf8)
![PWA](https://img.shields.io/badge/PWA-offline--first-5a0fc8)
![Gemini](https://img.shields.io/badge/Gemini-3.1%20Flash%20Lite-4285f4)

專為台灣外送夥伴（Uber Eats / Foodpanda）打造的**外送專法與實質時薪差額補貼精算系統**，依勞動部外送專法規範，精算雙週週期的保底差額、疊單實質時薪，並提供每日全球外送情報。

👉 **立即使用：<https://wumoztw.github.io/delivery-subsidy-calc/>**

## 核心願景

- 讓外送夥伴自己算得清楚：法定保底、補發差額、疊單到底值不值得，一目了然。
- **100% 本機離線運算（PWA）**：所有訂單資料只存在你的裝置（localStorage），絕不上傳任何伺服器，保護隱私。

## 主要功能

- ⚡ **雙週週期精算與時薪保底**
  - 法定最低保障時薪（最低工資 × 1.25）自動換算，內建歷年最低工資表，依訂單日期自動套用，跨年也正確。
  - 補發差額：$\Delta R = \max(0, \text{Total}_{\text{legal}} - R_{\text{base}})$。
  - 每筆訂單記日期時間，自動歸入雙週帳期（週一 04:00 切期），可切換本期、歷史各期、未標日期或全部。
  - 法定工時模式可切換：**獨立累加（對帳）**（逐單起迄分鐘加總）或**經驗倍率表**（1 疊 1.00x、2 疊 1.75x、3 疊 2.50x，每多 1 疊 +0.75x，用來估產值）。
  - **2027 新制與跨年自動切換**：內建 2027/01/01 起最低工資 205 元（法定時薪保障 **NT$ 256.25／時**、每趟基本報酬下限 **NT$ 48**／兩趟疊單 **NT$ 96**），依「接受派單時間」自動判定新舊制，跨年雙週期（2026/12/21–2027/01/04）精準分段計算。
  - **優物流／優快送排除專法**：新增訂單時可勾選「優物流／優快送行程」，開啟後自動排除於專法工時、保底金額與差額補貼抵扣之外。
- ⏱️ **即時接單／完成打卡器（Live Order Tracker）**
  - 一鍵「＋ 接單」支援單張與 1～4+ 張夾單即時打卡，各單提供獨立的「完成」與「取消／轉單」按鈕。
  - 透過 `localStorage`（`dsc_live_tracker_v1`）自動保存進行中訂單，重整或關閉網頁不中斷計時。
  - **自動 GPS 定位與直線距離計算**：按下「＋ 接單」與「完成」時預設自動抓取手機 GPS（非阻塞、5 秒逾時保護），以純本機 Haversine 公式計算接單點到送達點直線距離（km），**0 KB 網路耗損**，並提供 Google Maps 座標連結。
  - **「↩ 復原」防呆按鈕**：誤按「完成」時，可在已完成清單一鍵拉回「進行中」，完整保留原本的接單時間與 GPS 接單點。
  - **隨時結算已完成訂單**：即使有新單仍在進行中，也可先針對已完成的 1 單或多單進行「合併為夾單」或「拆成獨立單（依序結算）」結算，自動帶入各單時間區間（`orderTimes`）與聯集工時，且不影響進行中訂單計時。
  - 填寫車資視窗（`ManualModal`）頂部標題列內建「＋ 先接新單」按鈕，手機鍵盤彈出時仍可在不中斷輸入的情況下一鍵記錄新訂單。
  - **25 分鐘自動提醒**：第一張單滿 25 分鐘自動跳出醒目提醒橫幅（含震動提示，每單僅提醒一次）。
  - **手機版雙列響應式卡片**：手機版介面採用雙列卡片設計，確保接單時間與經過分鐘數（`已跑 X 分鐘`）完整顯示不被截斷。
- 🎯 **今日收入目標進度條（DailyGoal）**
  - 位於即時接單打卡器正下方，預設目標 `NT$ 2,000`（可快選 `1500 / 2000 / 2500 / 3000` 或自訂並自動記憶）。
  - **整日取高＋區分優物流**：一般外送單採 `Math.max(當日專法時間保底, 當日實領基本車資)`，避免高價單被低估且貼近雙週對帳邏輯；優物流／優快送行程則以實領車資獨立區分累計。
  - 顯示今日專法工時、預估剩餘工時、達標超額慶祝狀態、**🔥 連勝天數**與 **📅 本週達標天數（X / 7）**。
- ⏰ **時段收益分析（TimeSlotAnalysis）**
  - 依訂單時間自動歸入 **早餐／午餐／下午茶／晚餐／宵夜** 五個時段，顯示各時段平均時薪、總收入、收入佔比進度條，並標示 **🏆 最賺** 時段。
- 🎯 **全載具統一精算與專法準則**
  - 不再區分步行／腳踏車／機車，依平台統一計酬標準精算法定保底與實質時薪。
  - 已將保底跑法整合進「專法準則」分頁，因應 Uber Eats 2026 年 9 月取消傳統疊單、改採「單發＋途中短重疊夾單」，並納入 2027/01/01 官方公告與試算對照。
- 📰 **全球外送情報**
  - 每日定時透過 GitHub Actions 抓取全球 Uber 與 Foodpanda 新聞。
  - 由 **Google Gemini 3.1 Flash Lite** 自動篩選產業與勞權要聞，在地化轉譯為台灣華語，並附原文出處。
- 💬 **海外司機討論（r/UberEatsDrivers）**
  - 每 12 小時（台灣時間 06:00 / 18:00）透過 GitHub Actions 抓取 Reddit `r/UberEatsDrivers` 最新討論。
  - 由 **Google Gemini 3.5 Flash Lite** 過濾低價值貼文、整理成台灣繁中 2 句摘要，支援主題分類篩選（`演算法/接單`、`收入/保底`、`App異常`、`經驗/避雷`、`趨勢`）並附英文原標題與原文連結。
- 📋 **外送明細智慧解析**
  - App 文字剪貼簿秒貼，預覽標示「已抓到／漏欄」；疊單數不會自動推算，預設 1 疊，需手動切換。
  - CSV 批量匯入／匯出（繁中 UTF-8 含 BOM），以及手動快速記帳。
  - 費用拆解：基本行程費用、基本報酬加成、行程小計、顧客小費、活動獎勵。
- 🧾 **雙週對帳單與備份**
  - 一鍵產生完整雙週對帳單，可存成圖片（手機支援直接分享）、列印／存 PDF、複製文字。
  - 支援明細 CSV 匯出／匯入，以及 **JSON 完整備份／還原**（打包所有訂單、GPS 座標、設定與即時打卡狀態）。

另提供費率表年度提醒：11、12 月尚無明年最低工資、或跨年後沒有今年費率時，頁面會提示更新 `js/config.js`。

## 技術架構

| 層面 | 內容 |
| --- | --- |
| 前端 | Vue 3.5 多元件架構（`js/components/*.js` 字串模板元件，狀態由 `js/app.js` 以 `provide('dsc')` 提供）、Tailwind CSS（日系戶外手帳美學）、純原生 SVG 向量圖示系統（`js/icons.js`，Tabler/Lucide 俐落風格） |
| 計算核心 | 一律走 `js/calc.js`；`cycle.js`（週期歸屬）、`parser.js`（文字解析）、`statement.js`（對帳單）、`liveTracker.js`（打卡器、GPS 與 Haversine 距離） |
| 離線優先 | Service Worker（PWA，可加入手機主畫面）、以 `CACHE_VERSION` 為準的 Cache-Busting 自動快取更新 |
| 自動化（無伺服器） | GitHub Actions 定時工作流：`daily-news.yml`（每日 06:00、`scripts/fetch_news.py` + Gemini 3.1 Flash Lite）與 `reddit-feed.yml`（每 12 小時 06:00 / 18:00、`scripts/fetch_reddit.py` + Gemini 3.5 Flash Lite），結果分別寫入 `data/daily_news.json` 與 `data/reddit_feed.json` |
| 測試 | 內建 59 項純本機 Node.js 單元測試，涵蓋計算引擎、週期歸屬、文字解析、對帳單與即時打卡器（含 GPS／直線距離與復原） |

## 快速上手與本機開發

線上版直接開啟即可使用：<https://wumoztw.github.io/delivery-subsidy-calc/>

```bash
npm ci          # 安裝依賴
npm test        # 執行單元測試（node --test）
npm run build   # 複製 vendor 並編譯 Tailwind CSS
```

修改樣式時可用 `npm run watch:css`。更動 `sw.js` 的 `APP_SHELL` 清單或想強制全部重抓時，把 `CACHE_VERSION` 加一。

### 自架每日新聞抓取

1. Fork 本專案。
2. 到 repo 的 **Settings → Secrets and variables → Actions**，新增 secret `GEMINI_API_KEY`（於 Google AI Studio 申請）。
3. 在 Actions 分頁啟用 `Daily Delivery News`，可手動 `Run workflow` 測試；之後每日自動更新 `data/daily_news.json`。

本機測試：`pip install -r scripts/requirements.txt && GEMINI_API_KEY=xxx python scripts/fetch_news.py`。

## 授權條款

本專案以 [MIT License](https://opensource.org/licenses/MIT) 釋出。

## 免責聲明

本工具所有結果皆為依公開規範與使用者輸入資料所做的**估算**，不構成法律、稅務或任何正式認定；實際補貼與保障以主管機關規定及平台實際結算為準。全球外送情報由 AI 自動篩選與轉譯，可能有疏漏或誤譯，請以原文出處為準。本專案與 Uber、Foodpanda 及勞動部無任何隸屬或合作關係。
