# MIRA 會員追蹤與客服系統規劃

## 狀態與邊界

本文件為設計提案，尚未新增資料表、API、Storage bucket、權限或正式環境資料。現有 Supabase migration 已建立會員 profile、成年驗證、探索回應、配對、共鳴進度／答案與共鳴房間訊息；沒有客服案件、一般通知、會員行為追蹤或客服人員角色資料模型。實作前須確認部署環境、正式專案識別與 schema migration 狀態，並先備份及審查 migration；不可對正式資料執行 reset、seed、truncate 或覆寫。

## 建議階段

1. **盤點與政策：** 確認營運角色、案件 SLA、客服信箱、會員可查詢／刪除的資料、保留期限及同意告知。確認正式 Supabase 專案與目前 migration 狀態，只做唯讀核對。
2. **會員服務：** 先交付會員中心的資料完成度、帳號與驗證狀態、個人資料管理。資料完成度由必要欄位即時計算，不另存可推回敏感資料的評分。
3. **客服案件：** 建立案件、案件訊息、附件與案件進度查詢，然後建置受角色與指派範圍限制的客服工作台。
4. **最小化統計：** 在事件清單、目的、保留期限及會員告知確定後，再建立去識別化聚合指標；不先行埋設個人行為追蹤。
5. **驗證與上線：** 以兩個一般會員、未登入者、客服、主管及無權客服角色測試 RLS、附件權限、資料匯出／刪除及操作稽核；跑 migration dry-run、測試與 Production Build 後再安排上線。

## 建議資料模型

所有新表使用 UUID 主鍵、`created_at`／`updated_at`，啟用 RLS，明確撤銷 `anon` 權限；會員資料外鍵採 `auth.users`，刪除政策遵循帳號刪除／保留規則。

| 表 | 主要欄位 | 存取原則 |
| --- | --- | --- |
| `support_cases` | `id`、`member_id`、`category`、`subject`、`status`、`priority`、`assigned_to`、`due_at`、`resolved_at`、`closed_at` | 會員僅讀寫本人可編輯欄位及讀取案件；客服僅能查看其 team／指派範圍；主管依職責跨案件檢視。狀態轉換由 RPC/API 驗證。 |
| `support_messages` | `id`、`case_id`、`sender_id`、`body`、`visibility`、`created_at` | 會員只看 `public` 訊息；客服看授權案件的公開訊息與內部備註；會員不能建立內部備註或修改既有訊息。 |
| `support_attachments` | `id`、`case_id`、`uploaded_by`、`object_path`、`mime_type`、`byte_size`、`created_at` | 私有 bucket；短效簽署 URL；上傳需案件參與者授權、MIME allowlist、檔案大小限制與惡意檔掃描。物件路徑不暴露會員個資。 |
| `support_case_events` | `id`、`case_id`、`actor_id`、`event_type`、`safe_summary`、`created_at` | 僅追加寫入；會員只能看允許公開的案件進度；客服可查自身授權案件的變更記錄；不得把密碼、驗證文件內容或完整個資複製到摘要。 |
| `support_staff_roles` | `user_id`、`role`、`team_id`、`active`、`created_by` | 僅由管理者透過受審核的 server-side 管理流程維護；不可讓一般會員自行修改角色。初期角色限 `agent`、`supervisor`、`admin`。 |
| `member_notifications` | `id`、`member_id`、`type`、`safe_payload`、`read_at`、`created_at`、`expires_at` | 會員只讀取／更新本人通知的已讀時間；通知內容不含不必要的敏感資料。初期不儲存完整瀏覽／點擊軌跡。 |
| `member_activity_events`（後續評估） | `id`、`member_id`、`event_key`、`occurred_at`、最少必要非識別欄位 | 僅在完成目的告知及保留政策後導入；採允許清單 event key，排除訊息內容、精確位置、驗證文件和敏感興趣內容；短期保留後刪除或彙總。 |

客服 SLA、優先級與事件保留期限仍待營運政策確認，不應以程式預設假造正式承諾。會員互動紀錄應優先由既有服務交易資料按本人授權查詢，不建立重複的行為流水帳。

## API 草案

會員 API（Next.js route handlers 或明確授權的 Supabase RPC）：

- `GET /api/member/summary`：回傳 profile 完成度、profile 狀態、成年驗證狀態與必要的會員資料管理連結；不回傳驗證 provider reference。
- `GET /api/member/activity?cursor=...`：只彙整會員有權讀取的探索／配對／房間事件，支援分頁與資料匯出；不得讀取他人私密答案。
- `GET|POST /api/member/notifications`：僅列出本人通知並標記本人通知已讀。
- `GET|POST /api/support/cases`：分頁列出本人案件或建立案件。建立時校驗分類、文字長度、頻率限制與附件總量，成功後回傳不可猜測的案件編號。
- `GET /api/support/cases/:caseId`、`POST .../messages`、`POST .../resolve`、`POST .../satisfaction`：每次都由 server 驗證登入會員為案件擁有者；結案與滿意度提交採明確狀態轉換。

客服工作台 API：`GET /api/staff/cases`、`POST /api/staff/cases/:caseId/assign`、`PATCH .../status`、`POST .../messages`、`POST .../notes`、`GET /api/staff/metrics`。每個 handler 必須驗證客服角色、team／案件指派範圍與欄位 allowlist；管理統計只回傳聚合值，並記錄必要的管理操作稽核。

## 安全與隱私控制

- 以 `auth.uid()` 作為會員身份來源；拒絕請求中自帶的 `member_id` 覆蓋登入身份。
- 角色查核使用鎖定 `search_path` 的安全函式／受控 server API。不可將 service-role key 放入瀏覽器，也不可讓客服角色自助升權。
- 先在 RLS 隔離資料，再於 API 做二次授權；列表查詢需分頁、排序白名單與速率限制。
- 客服只看工作所需欄位；預設隱藏電子郵件、驗證參考碼、生日、私人偏好和配對答案。內部備註與會員訊息分離，內部備註不進 realtime channel。
- 附件限私有儲存、短效下載連結、檔案大小與格式白名單、內容掃描；記錄存取事件並設定刪除期限。
- 會員活動統計採目的限定與最少收集；優先採日／月聚合人數、功能使用次數及 cohort 留存比例，避免輸出可識別會員的明細或小樣本切片。
- 期限到期刪除或匿名化案件附件、訊息及分析事件；保留客服案件的法律／營運必要性與刪除例外需先由政策確認。

## 上線前驗收

- 非登入者無法讀寫會員與案件資料；會員 A 無法讀取或改動會員 B 的案件、通知、附件或訊息。
- 未指派客服不能瀏覽案件本文或附件；指派客服只能處理其授權 team 範圍；主管權限可稽核。
- 會員永遠不能送出內部備註、修改處理人、優先級或案件稽核記錄。
- 附件 URL 到期失效，跨案件路徑不可猜測或下載；上傳錯誤類型與超限檔案會被拒絕。
- 保留期清除工作可重入、具稽核，匯出／刪除請求不會越權洩漏其他會員資料。
- 管理統計不回傳個人識別資訊；事件清單、用途、告知與退出機制先於分析上線。
