# jp-income-wall 接手紀錄

## 專案定位與地區標記
- **產品名稱**：年収の壁・安全シフト計算（Japan Income Wall Calculator）
- **Slug / Repo**：`jp-income-wall` / `peterkuo/jp-income-wall`
- **地區分類**：**(A) 類硬地區限定 App**，ISO 3166-1 alpha-2 地區代碼：**`JP`**（公開清單 `webApps` 標記 `data-region="JP"`）。
- **語系政策**：依 `webapp-kit/languages.md` 豁免條款，產品內文 UI 僅提供 `ja` + `en`（其餘語系回退 `en`）；`tools/directory-names.json` 已填齊全 18 語系簡短名稱並附日本地區標示。
- **目前版本**：`v001 · Beta`（`version.js` 為 `v001`，頁首顯示 `v001 · Beta by TaiOne`）。

## 預覽編號與離線單檔
- 執行 `node tools/icons.mjs` 產生圖示、`node tools/prepare-preview.mjs` 確認 `v001` 並建置 `offline.html`。
- `offline.html` 為單檔零 CDN 離線包，僅保留 `#feedback` 外部白名單連結，含完整 MIT License。

## 本機預覽、測試與發布指令
```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```
共用庫品質閘門：
```sh
node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs jp-income-wall
node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs jp-income-wall
```

## GitHub 儲存庫、Pages 與公開目錄狀態
- **GitHub 儲存庫**：`https://github.com/peterkuo/jp-income-wall`（Public，主分支 `main`）
- **核心程式提交**：`c2dda8d21a1e3ea0ffececa46430d6fb7561486e`（已推送 `origin/main`）
- **Pages 正式網址**：`https://peterkuo.github.io/jp-income-wall/`（已啟用 `main` `/` 根目錄部署，HTTPS 強制）
- **公開清單投遞**：已透過 `publish-app.mjs jp-income-wall --publish --queue` 投遞至 `webApps` 佇列（`directory_queue` `id: 192`，標註 **(A) 類硬地區限定**、`data-region="JP"`、`Beta` 標籤）。
- **Local 測試清單**：已透過 `catalog.mjs --add jp-income-wall "Japan Income Wall"` 登記至 `webapp-kit/catalog.local`（4417 服務未啟動時待下次啟動後刷新）。

## 已測項目與結果
- `node tools/prepare-preview.mjs`：PASS（`v001`，同步產出 `offline.html`）
- `node --test tools/verify.mjs`：19/19 PASS（含 `calc.js` 103/106/130/150 萬壁壘與死區數學驗證、`(A)` 類 `ja`+`en` 語系測試、18 語系 `directory-names.json`、離線單檔與 SW 一致性）
- `node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs jp-income-wall --strict`：PASS（0 error, 0 warn）
- `node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs jp-income-wall`：PASS（5/5 gates）
- 無頭 Edge 深度互動與 Hit-Test（`1280x800` 與 `390x844`、`en`/`ja`、`file://offline.html`、牆面切換/時給微調/Reset+Undo/`?` 彈窗稅制切換）：ALL PASS（0 溢位、0 遮擋、手機按鈕全數 ≥ 44×44px）

## 免責與法規常數依據
- 主畫面結果區與「？」說明頁均明示「僅供本機試算參考，非正式法律／稅務意見」。
- 模型依據：令和 7 年度（2025–2026）税制改正（給与所得控除最低 65 万円、基礎控除特例含所得税 160 万円上限）、従来基準（103 万円）、国民年金（年額約 20.4 万円）、国民健康保険（均等割＋所得割目安）、協会けんぽ・厚生年金・雇用保険（約 14.8%）。

## 已知限制與下一步
- 住民税均等割・国民健康保険料依日本各市町村實際規定略有差異，本試算採東京／全國基準目安。
- 待轉正（移除 `Beta`）前可補齊 5 角色黑盒假人驗貨（Persona QA）與實機 Safari / Chrome 安裝測試。

- 2026-12-27 (v002): 依 R105/R154 補齊 `[hidden] { display: none !important; }` / `#toast:not(:popover-open):not(.show)` 防護，`stability-lint` 0 錯誤與 `stability-smoke` 8/8 通過。
