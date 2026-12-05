# 工作進度
- 專案：手術模擬器（環境建設串）
- 最後更新：2026-12-05
- 狀態：執行中

## 目標
- 可本地執行/建置的開發環境、CI、GitHub Pages 部署、即時分層網格與物理互動基礎。

## 進度
- 已完成：Vite+TS+Three.js 骨架；XPBD 軟組織與分層網格生成；按壓/切割互動；CI 與 Pages workflow；README、架構文件。
- 進行中：無
- 待處理：建立 GitHub 儲存庫並推送；瀏覽器實測 FPS；引入 Rapier（視遊戲設計）；套用醫學串參數。

## 修改紀錄
| 檔案 | 修改內容 | 風險 |
|---|---|---|
| 全部（新專案） | 初始骨架，本地 git commit 1 次 | L1 |

## 測試結果
- typecheck：通過；vitest 4/4：通過；vite build：通過；npm audit：0 漏洞（皆已實際執行）
- 未驗證：瀏覽器實際渲染與效能、GitHub Actions 實跑、Pages 部署。

## 資安與風險
- 依賴 npm audit 無已知漏洞。CI 權限最小化。組織參數為占位值，非醫學數據。

## 待使用者決策
- 儲存庫建立（本階段無權限建立新 repo）；公開或私有（私有庫的 Pages 需付費方案）。

## 下一步
- 取得儲存庫後推送並啟用 Pages。

## 更新（醫學參數整合）
- 已推送至 Addiorsoe/surgical-sim；已產生單檔可執行 release/surgical-sim.html（無頭 Chrome file:// 驗證無腳本錯誤）。
- 已整合 tissue_params.json 為 4 層真實質量/剛度；vitest 4/4、型別檢查、建置通過。重力下皮膚沉降約 11 mm 屬模型預期（先沉降再互動）。
- 受阻：Pages 需使用者在 Settings → Pages 選 GitHub Actions；Release 頁面無權限建立。
- 未驗證：Ogden、各向異性、撕裂閾值、手感與 FPS。
