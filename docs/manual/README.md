# 操作手冊（自動截圖 · EOS 機制 5）

TradingRDBS：真開埠後由 Puppeteer 依劇本操作畫面、紅框標註並產出 HTML／Markdown。**不進** `scripts/check.ps1`。

先 JWT 登入（demo / demo123），再建帳戶、標的、委託。

## 產生

```powershell
.\gradlew.bat bootRun          # 另開終端，等 :8095 UP
.\docs\run-manual.ps1          # 或 -Headed / -Open / -InstallDeps
.\gradlew.bat bootRun          # 重啟後前台「操作手冊」才是新版（processResources）
```

首次執行會在 `docs/ui-smoke` 安裝 puppeteer（一次性）。

## 檔案

| 路徑 | 說明 |
|------|------|
| `flows.mjs` | 劇本（唯一真相）：3 章＝首頁全貌 → 主流程 → 名詞小辭典 |
| `build-manual.mjs` | 執行器＋渲染；專案專屬動作在 `projectUi`，埠與就緒元素在 `PROJECT` |
| `操作手冊.html`／`.md` | 產物（執行後產生，可提交） |
| `shots/*.png` | 步驟截圖；`00-overview.png` 為導覽圖 |
| `shots/_fail-*.png` | 失敗除錯用（不進 jar、不提交） |

## 名詞小辭典

劇本最後一步會開 `/docs/glossary.html` 截圖（章節「延伸：名詞小辭典」）；首頁導覽的 `nav-glossary` 與 `nav-manual` 並排。

## 維護

- 畫面 `data-testid` 改名 → 重跑會失敗並留 `_fail`，避免手冊悄悄過期。
- 這是 **最小骨架**（3 章）；要滿版（hover 呼叫鏈、結局導覽圖）對照 `FinTechDemo`／`TradingSagaTCC`／`PreTradeRiskEngine`。

權威：EngineeringOS `knowledge/new-project-docs-matrix.md` §機制 5。
