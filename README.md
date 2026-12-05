# 手術模擬器 (surgical-sim)
網頁版手術模擬器技術底座：Vite + TypeScript + Three.js；自製 XPBD 軟組織物理，即時生成分層網格（皮膚/脂肪/肌肉），支援按壓與切割。

## 本地執行
需求：Node >= 20。
```
npm ci
npm run dev        # http://localhost:5173
npm run check      # 型別檢查 + 測試 + 建置
npm run preview    # 預覽 dist（本地部署）
```
## 直接執行（免安裝 Node）
下載 `release/surgical-sim.html`，雙擊用 Chrome/Edge 開啟即可。重新打包：`npm run pack`。

## 部署
推送至 main 後，`deploy.yml` 建置並發布 GitHub Pages（需在 Settings → Pages 選 GitHub Actions）。
## 結構
`src/physics` XPBD 求解器 · `src/mesh` 即時網格生成 · `src/config/tissue.ts` 組織參數（占位，待醫學串提供） · `docs/ARCHITECTURE.md` 選型說明
