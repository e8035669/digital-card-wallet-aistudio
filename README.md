# Digital Card Wallet（數位商品卡錢包）

用來儲存 7-11、全家等便利商店「商品卡／禮物卡」的純前端網頁應用。

多數票卡／會員卡 App 一張卡只能存一組條碼，但便利商店商品卡的背面通常有**兩組條碼**（例如 7-11 的 `31-xxxxxxxxxxxx` 與 `xxxxxxxxxxxxxxxx`），結帳時需依序出示。本專案讓一張卡同時保存並顯示兩組條碼，不必再隨身攜帶實體卡。

## 功能

- 新增卡片：選擇卡片類型、命名，輸入或掃描條碼
  - 手動輸入
  - 相機即時掃描（同一內容需連續讀到 3 次才採用，避免 Code 39 等無檢查碼條碼的誤讀）
  - 上傳圖片辨識條碼
  - 已知卡片版式的類型會限定掃描格式與條碼長度（7-Eleven 只接受 Code 128；全家禮物卡只接受 Code 39，且兩組條碼皆須為 16 個字元）
  - 每組條碼會記錄條碼格式（Code 128、Code 39 等）：掃描時自動帶入偵測到的格式，手動輸入時預設為卡片類型的格式（全家禮物卡為 Code 39，其餘為 Code 128），也可手動切換
- 卡片類型（見 [constants.ts](constants.ts)）：

  | 類型 | 條碼數量 | 預設格式 |
  | --- | --- | --- |
  | 7-Eleven Merchandise Card | 2 | Code 128 |
  | Library Card | 1 | Code 128 |
  | Generic Card | 1 | Code 128 |
  | FamilyMart Gift Card | 2 | Code 39 |
  | Generic Gift Card | 2 | Code 128 |

- 卡片列表（依建立時間新到舊排序）、卡片詳情（同畫面顯示兩組條碼）、在詳情頁切換條碼格式、刪除卡片
- 資料只存在瀏覽器 `localStorage`（key：`digital-wallet-cards`），無後端、無帳號、不上傳任何資料

## 技術架構

- React 19 + TypeScript 7 + Vite 8
- Tailwind CSS（CDN）
- [JsBarcode](https://github.com/lindell/JsBarcode)（CDN）：依卡片記錄的格式將字串繪製成 SVG 條碼
- [html5-qrcode](https://github.com/mebjas/html5-qrcode)（CDN）：相機與圖片掃描
- 沒有路由與狀態管理套件，`App.tsx` 以 `view` 狀態（`list` / `add` / `detail`）切換畫面

```
App.tsx                  畫面切換與卡片 CRUD（狀態來源）
types.ts                 Card、CardType 型別
constants.ts             各卡片類型的名稱、條碼數量、欄位標籤與預設條碼格式
utils/barcodeFormat.ts   條碼格式清單、掃描格式對應、內容與長度驗證
hooks/useLocalStorage.ts localStorage 持久化 hook
components/
  CardList.tsx           卡片列表 / 空狀態
  AddCard.tsx            新增表單、掃描方式選擇、圖片掃描
  Scanner.tsx            相機掃描（html5-qrcode）
  CardDetail.tsx         卡片詳情，顯示 1~2 組條碼
  Barcode.tsx            JsBarcode 的 React 包裝（依格式繪製，無法編碼時退回 Code 128）
  BarcodeFormatSelect.tsx 條碼格式下拉選單
  icons/                 SVG 圖示
```

資料模型：

```ts
interface Card {
  id: string;
  name: string;
  type: CardType;
  barcode1: string;
  barcode2: string | null; // 單條碼卡片為 null
  barcode1Format?: BarcodeFormat; // JsBarcode 格式名；舊資料沒有此欄位時視為 CODE128
  barcode2Format?: BarcodeFormat;
  createdAt: string;       // ISO 8601
}
```

### 已知注意事項

- JsBarcode 與 html5-qrcode 由 `index.html` 以 `<script>` 從 CDN 載入並以全域變數使用，離線時無法顯示或掃描條碼。
- 相機掃描需要 HTTPS 或 `localhost`（`metadata.json` 宣告了 `camera` 權限）。
- 目前 UI 文字為繁體中文，卡片類型尚未包含全家。

## 開發環境（pixi）

本專案使用 [pixi](https://pixi.sh) 提供 Node.js / npm，**請一律透過 `pixi run` 執行 npm 相關指令**，不要使用系統自帶的 node/npm。

```bash
pixi run install     # npm ci，安裝依賴
pixi run dev         # 啟動開發伺服器 http://localhost:3000
pixi run build       # 建置到 dist/
pixi run preview     # 預覽建置結果
pixi run typecheck   # tsc --noEmit
```

需要臨時執行其他指令時：

```bash
pixi run npm install <package>
pixi shell           # 進入含 node/npm 的 shell
```

任務定義在 [pixi.toml](pixi.toml)；`pixi.lock` 與 `package-lock.json` 都應納入版本控制。

## 部署

推送到 `main` 後，[.github/workflows/deploy.yml](.github/workflows/deploy.yml) 會自動建置並部署到 GitHub Pages（`vite.config.ts` 的 `base: ''` 使用相對路徑）。
