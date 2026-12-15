# 房貸本息攤還試算 v1.0.0

## 本地使用
解壓縮後直接雙擊 `index.html`。所有 HTML、CSS、JavaScript 均為本地相對路徑；不需要安裝套件、啟動 Server 或連線網路。

## GitHub Pages
1. 在 GitHub 建立 Repository。
2. 將本資料夾內的 `index.html`、`css/`、`js/`、`.nojekyll`、`README.md` 上傳到 Repository 根目錄（不要多包一層資料夾）。若使用圖形介面看不到 `.nojekyll`，可直接建立同名空檔。
3. 進入 Settings → Pages，Build and deployment 的 Source 選 Deploy from a branch。
4. 選擇 `main`（或實際分支）與 `/ (root)`，按 Save。
5. 部署成功後從 Pages 設定頁開啟顯示的網址。

## 試算說明
- 本金單位為萬元；明細為元。年利率 0–15%，貸款年限 1–50 年。
- 固定利率、本息平均攤還，月利率 = 年利率(%) / 1200。每月還款 = P*r/[1-(1+r)^(-n)]，零利率則為 P/n。
- 每年度顯示 12 期平均月還款、月本金、月利息與年度總額、比例及剩餘本金。點選年度或圖表柱展開逐月明細。
- 無寬限期、提前還款及費用。內部保留小數精度，顯示四捨五入至兩位，最後一期調整浮點尾差以歸零。
- 試算不傳送或持久化使用者輸入資料。
