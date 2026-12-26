# MIRA｜覓然 設計系統

## 品牌

- **英文名稱：** MIRA
- **中文名稱：** 覓然
- **標語：** 在茫茫人海，遇見剛好的你。
- **定位：** 成年異性交友與社交平台，核心特色為原創三階探索配對機制。
- **平台：** iOS、Android、Web。
- **視覺方向：** 深色、高級、浪漫、帶有克制的科技感。

Web 的探索頁會從 Supabase 查詢已啟用且通過有效成年驗證的會員，並透過資料庫 RPC 記錄有興趣／略過及雙向配對。正式探索仍要求可信任的成年驗證結果與已啟用 profile；驗證 provider／人工審核流程需由部署者設定。

## Web 本機示範流程

- `/onboarding` 保留本機 18+ 門檻表單；出生年月日只在當下用於年齡計算，不會保存。首頁的「開始探索」會進入正式探索頁。
- 本機 onboarding 示範只在未設定 Supabase URL 與 Publishable Key（或舊版 anon key）時運作，資料只存於當前分頁的 `sessionStorage`。
- 本機 onboarding 不會建立 Supabase 帳號、驗證成年資格或產生探索資格。正式探索請使用會員帳號登入。
- `/explore` 不使用本機示範對象。候選人依資料庫 RLS 顯示，排除登入者本人、已送出探索回應及已配對對象；互相有興趣時由 RPC 建立配對。
- `/matches/[matchId]` 使用三階共鳴房間；階段答案由資料庫鎖定，雙方提交後才互相揭曉，並依序解鎖興趣／作息、深度自介／關係期待與頭像／留言。

## 會員系統基礎

- `/sign-up` 與 `/login` 使用 Supabase Auth 電子郵件／密碼流程；未設定專案 URL 與公開金鑰時，表單會停用且不送出資料。
- `/members/me` 以登入者身分讀取本人資料。電子郵件保留在 Supabase Auth，不複製到公開資料表。
- 註冊頁只在瀏覽器當下檢查生日是否滿 18 歲，不傳送或保存生日。這不是可信任的成年驗證；新 profile 維持 `draft`，直到授權驗證流程確認成年並啟用。
- 探索頁使用 `current_user_can_explore()` 檢查登入者資格，並呼叫 `start_exploration` 與 `record_exploration_response`；已配對紀錄由 `matches` 資料表讀取。
- 共鳴房間使用 `get_match_room_state()`、`submit_match_stage_answer()` 與 `submit_micro_date_choices()`；答案 RLS、頭像 Storage 與留言政策都要求有效會員資格及階段解鎖。
- 性別與交友偏好存於僅本人可讀寫的 `member_private_details`。頭像放在 private `member-avatars` bucket，採擁有者 RLS 與 5 MB 圖片限制。
- 正式上線前仍須設定 Supabase Auth email confirmation，並實作可信任成年驗證的 provider callback 或人工審核流程。不可把 service-role key 放入瀏覽器。

## 品牌色彩

| Token | 色碼 | 建議用途 |
| --- | --- | --- |
| `MIDNIGHT_BLACK` | `#0B0B12` | 品牌主背景 |
| `DEEP_PURPLE` | `#6A3CCF` | 主要品牌識別與主要行動 |
| `DREAM_PINK` | `#FF6FB3` | 浪漫強調、次要行動 |
| `STAR_PURPLE` | `#B89BFF` | 亮點、焦點與互動提示 |
| `CARD_BACKGROUND` | `#191824` | 卡片與次層表面 |
| `TEXT_PRIMARY` | `#F5F2FA` | 主要文字 |
| `TEXT_SECONDARY` | `#A5A0B2` | 說明與輔助文字 |

唯一色彩來源為 `packages/design-tokens`。不可在畫面中另造或任意調整品牌色；跨平台元件優先使用 TypeScript token，Web 全域樣式使用 `colors.css` 變數。

## 基礎視覺尺度

- 間距使用 `spacing` 階梯（4、8、16、24、32、48）。
- 圓角使用 `radii` 階梯；按鈕、輸入框與卡片各自沿用共用尺度。
- 字級與字體族由 `typography` 集中管理；使用系統字體，繁體中文優先採作業系統合適的中文字型。
- 深色品牌主題是預設主題。表面層次以背景、細緻邊線與留白區分，不以大量陰影或螢光效果堆疊。

## 共用元件

`packages/ui` 使用 React Native primitives，供 Expo 原生 App 與 Next.js（React Native Web）共用。

- **Button：** `primary`、`secondary`、`ghost` 三種層級與 `small`、`medium`、`large` 尺寸。須保留原生鍵盤／觸控行為、禁用狀態及可見文字。
- **Card：** 用來組織相關內容，採用卡片背景、共用圓角與舒適內距。
- **Input：** 必須提供可理解的標籤；錯誤訊息須有文字內容，不可只用顏色表示。
- 共用元件不可將尚未串接的按鈕或輸入框偽裝成可用產品功能。

## Logo 規範

### 正式品牌主視覺

- 正式品牌主視覺為 `apps/web/public/brand/mira-primary-logo.png`（原始 1254 × 1254 PNG）。此圖已經完整包含男女面對面的側臉、MIRA 與「覓然」字樣、紫粉色環抱光圈及星空星光效果。
- 網站首頁主視覺、登入／註冊頁品牌展示及頁面品牌介紹區使用此原圖。必須完整保留原圖，不裁切、不重繪、不替換或修改人物剪影與構圖；以 `object-fit: contain` 顯示完整正方形比例，手機版同樣完整呈現。
- Web 導覽列的 `MiraBrandLogo` 使用同一原圖作完整方形標識，桌面顯示 42 px，手機顯示 34 px；不得遮罩裁切。品牌名稱與標語可在圖片旁以可讀文字呈現。

## 網站功能呈現原則

- 首頁與 `/features` 說明「初遇、共鳴、相識」三階探索。探索／雙向配對、共鳴房間分階揭露與解鎖後文字訊息依實際服務狀態介紹。
- 每日精選、照片分享、個人動態、好友、附近會員、語音／視訊、社群聊天室、通知中心與客服案件等未實作服務，必須標示「規劃中」，不可放置會造成已上線誤解的操作入口。
- 會員中心目前提供個人資料管理。會員資料完成度、互動／使用紀錄、通知中心及會員服務管理整合仍待規劃。
- 會員追蹤與客服系統的資料模型、API、RLS／角色權限及隱私建議記錄於 `docs/member-service-support-plan.md`。該文件為提案，不代表已有資料表、API、管理後台或正式資料追蹤。

Logo 核心由兩道斜向幾何環交錯而成，象徵兩個不同的人。紫粉漸層由左上延伸至右下，青藍漸層由右上延伸至左下；四個交叉處以遮罩交替呈現穿插層次，中央為純白內凹四角星芒。青藍色 `LOGO_CYAN`、`LOGO_BLUE` 僅供此 Logo 漸層使用，不改變其他品牌色用途。`packages/ui/src/Logo.tsx` 管理 Logo 形式，圖形由 `LogoMark.native.tsx` 與 `LogoMark.web.tsx` 跨平台繪製；App Icon 的向量母版位於 `apps/mobile/assets/mira-app-icon.svg`，輸出的 PNG 由 Expo 設定載入。

支援以下使用形式：

1. **主 Logo（`primary`）：** 圖形置上，搭配 MIRA｜覓然與品牌標語。
2. **圖形 Logo（`mark`）：** 僅雙軌交錯環與中央四角星芒，用於狹小空間。
3. **橫式 Logo（`horizontal`）：** 圖形在左、品牌名稱與標語在右。
4. **單色 Logo（`monochrome`）：** 單一 `TEXT_PRIMARY` 色，使用於深色背景或單色輸出。
5. **App Icon（`app-icon`）：** 深色滿版底、置中的雙軌交錯環與四角星芒，不放文字或標語。

保持圖形比例，不可拆開或重排雙軌交錯順序；中央星芒保持置中。Logo 四周至少保留圖形寬度 1/5 的淨空；小尺寸優先使用圖形 Logo。避免將 Logo 放在低對比或複雜照片上。

## App Icon 規格

- 向量來源：`apps/mobile/assets/mira-app-icon.svg`。
- 商店交付：由向量來源輸出 **1024 × 1024 px、sRGB、完全不透明 PNG** 至 `apps/mobile/assets/mira-app-icon.png`，並由 Expo `app.json` 的 `icon` 欄位載入；背景使用 `MIDNIGHT_BLACK`，圖形置中並保留安全邊界。
- 不放文字、標語、外框或透明背景；不要在來源圖預先裁切圓角，由平台套用圖示遮罩。
- iOS、Android 各平台所需的 adaptive icon／商店尺寸，應由同一向量母版輸出，不可各自改色或重畫。
- Android adaptive icon 與商店所需的其他尺寸仍須由同一向量母版輸出，不可各自改色或重畫。

## 跨裝置版面與無障礙

- 手機、平板與桌面共用同一套元件；內容可自然換行，主要欄位保留可讀最大寬度，不以固定手機畫布限制 Web。
- 互動目標須有清楚文字、足夠觸控尺寸與鍵盤焦點提示；使用語意角色、可辨識標籤與有意義的錯誤訊息。
- 文字與背景需具良好對比；狀態不可只靠色彩表達。尊重平台字體縮放與減少動態效果的設定。

## 專案分層

- `apps/mobile`：Expo iOS／Android App 入口。
- `apps/web`：Next.js Web 入口，以 React Native Web 呈現共享 UI；Next.js 使用 Webpack 與 `.web.*` 平台副檔名解析共享元件。
- `packages/design-tokens`：品牌色彩、間距、圓角與字體尺度。
- `packages/ui`：跨平台 Logo、Button、Card、Input 與設計系統預覽首頁。
- `tests`：共用 tokens 與 UI 元件測試。
- Web Auth、候選探索、雙向配對與三階共鳴房間已接通 Supabase。可信任成年驗證 provider／人工審核、每日推薦、配對後即時推播，以及原生 App 端的探索流程仍未完成。本機 onboarding 示範不可冒充正式資格或配對。

## Web 星空與互動版面

- 首頁保留一組主導覽，完整功能狀態集中於 /features。主視覺以原始正方形比例呈現，登入與註冊在 840px 以下改為單欄。
- 星空以品牌色繪製，僅在允許動態效果時緩慢變化。主要按鈕採深紫為底，混入少量夢幻粉，維持淺色文字可讀性。
- /demo 的四顆星對應四個展示話題。第四次解鎖才顯示示範頭像。展示對話只留在當前畫面，切換人物、重設或離開即清除。正式房間仍依雙方三階互動解鎖。
