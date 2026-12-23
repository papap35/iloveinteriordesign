# iloveinteriordesign

文山透天 3F 開放式套房（660×540 cm，約 10.8 坪＋前陽台）的平面配置圖與 3D 預覽。

- `site/` 對外發佈內容：`index.html`（入口）、`floorplan.html`（平面 v59）、`viewer3d.html`（3D v34）、`angles/`（27 張角度圖（每次改版後執行 `python3 scripts/angles.py` 重拍））
- `src/app.js` 3D 場景原始碼；`scripts/build.py` 把 three.js r149 與 app.js 組成單檔 `site/viewer3d.html`
- `npm install && npm run build && npm run check` 本地重建與檢查

## CI/CD
`.github/workflows/pages.yml`：PR 與 push 都會重建＋檢查；push 到 `main` 自動部署 GitHub Pages。
一次性設定：Repo → Settings → Pages → Source 選 **GitHub Actions**。
網址：`https://<帳號>.github.io/iloveinteriordesign/`

## Pages vs Vercel 評估
| 項目 | GitHub Pages | Vercel |
|---|---|---|
| 適合度 | 純靜態單檔 HTML，完全夠用 | 同樣可，但多為框架/SSR 設計 |
| 設定 | 一個 workflow，零額外帳號 | 需 Vercel 帳號並連 repo |
| PR 預覽 | 無原生（可另加 workflow） | 每個 PR 自動預覽網址（最大優勢） |
| 費用 | 免費（公開 repo；私有 repo 需付費方案） | Hobby 免費，限非商業用途 |
| 隱私 | 網站一律公開（私有 repo 也是，除非 Enterprise） | Hobby 可開密碼保護需付費；預設公開網址 |
| 容量 | 站台 1 GB、月流量 100 GB 軟限制（本站約 7 MB） | 足夠 |
| 自訂網域 | 支援 | 支援 |

**建議**：先用 GitHub Pages（本專案是靜態檔、已有 Actions CI，維護成本最低）。若之後想要「每次改圖就有 PR 預覽連結給家人/設計師看」或需要密碼保護，再加 Vercel（Root Directory 設 `site`，Build Command 留空），兩者可並存。
注意：內含住家平面與尺寸，Pages 網址任何人拿到都能看；若介意請用私有 repo＋Vercel 密碼保護，或只分享 Artifact 連結。
