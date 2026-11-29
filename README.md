# 微景共學 MiniView Studio V5.6

瀏覽器端微型取景框與鑰匙圈設計工具。保留 AI 提示詞、素材組合、自訂圖片匯入及模型輸出功能。無需 API Key 或建置程序。

## 本機使用
直接以 Chrome 或 Edge 開啟 `index.html`。

## GitHub 與 Vercel 部署
1. 建立 GitHub repository，建議命名 `miniview-studio`。
2. 將本資料夾內的檔案上傳至 repository 根目錄並 commit 至 main。
3. 在 Vercel 選擇 Add New → Project，匯入該 GitHub repository。
4. Framework Preset 選 Other；Root Directory 為 repository 根目錄，不需 Build Command，Output Directory 使用預設（若需指定則填 `.`）。
5. Deploy。正式網址以 Vercel 顯示為準。日後更新 main 分支可觸發重新部署。

## 注意事項
本版保留原始 V5.6 建模及輸出邏輯。實際列印前請在 Bambu Studio 檢查切片與接合結構。本部署包不包含帳號憑證。公開發布前請確認內建素材及匯入素材的使用授權。
