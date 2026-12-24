# mashiro Portfolio

[![CI](https://github.com/etihw-fff/mashiro-portfolio/actions/workflows/ci.yml/badge.svg)](https://github.com/etihw-fff/mashiro-portfolio/actions/workflows/ci.yml)

制作したWebアプリケーションやデザイン作品を紹介するポートフォリオサイトです。

## 主な機能

- 無限に循環する横スクロールギャラリー
- ホイール・ドラッグ・慣性移動による操作
- カードの移動位置に連動するパララックス
- 画面サイズに応じたカードサイズ・複製枚数の調整
- リサイズ前後のスクロール位置の維持
- キーボード操作とフォーカス管理
- 作品詳細のオーバーレイ表示

## 技術構成

| 分類                     | 技術                                                |
| ------------------------ | --------------------------------------------------- |
| Framework                | Next.js / App Router                                |
| UI                       | React                                               |
| Language                 | TypeScript                                          |
| Styling                  | Tailwind CSS / SCSS                                 |
| Animation                | GSAP / Draggable / InertiaPlugin                    |
| Component Development    | Storybook / Vite                                    |
| Unit & Component Testing | Jest / React Testing Library                        |
| E2E Testing              | Playwright                                          |
| CI                       | GitHub Actions                                      |
| Code Quality             | ESLint / Stylelint / Prettier / Husky / lint-staged |

## 実装上の工夫

### 無限スクロール

画面幅とカード幅から必要な複製枚数を計算し、GSAPのタイムラインを循環させることで、左右への連続したスクロールを実現しています。

### 操作方法の統合

ホイール・ドラッグ・慣性移動・キーボード操作でスクロール位置を同期し、操作方法を切り替えた際の位置のずれを防いでいます。

### レスポンシブ対応

スクロール位置をカード単位で保持し、画面サイズの変更によってカード幅や複製枚数が変化した場合も位置を復元します。

### アクセシビリティ

複製されたカードのTab移動対象を制御し、矢印キーによる移動、Enter・Spaceによる詳細表示、Escapeによる終了、詳細表示終了後のフォーカス復元に対応しています。

### 静的サイト生成

Next.jsのStatic Exportを利用しています。環境変数によって配信先のサブパスと公開オリジンを設定できます。

## ディレクトリ構成

```text
src/
├── app/                   # ページ・レイアウト・メタデータ
├── assets/                # 作品画像
├── components/            # UIコンポーネント
├── data/                  # 作品データ
├── features/
│   ├── gallery/           # ギャラリー・アニメーション・操作制御
│   └── overlay/           # 作品詳細表示
└── lib/                   # サイト設定

e2e/                       # E2Eテスト
.storybook/                # Storybook設定
.github/workflows/         # CI設定
```

## セットアップ

### 動作環境

- Node.js >= 24.20.0 < 25
- npm >= 11.19.0 < 12

### インストール

```bash
npm ci
```

### 開発サーバー

```bash
npm run dev
```

http://localhost:3000 で確認できます。

### 環境変数

必要に応じて `.env.example` を参考に `.env.local` を作成してください。

| 変数                  | 用途                 |
| --------------------- | -------------------- |
| NEXT_PUBLIC_BASE_PATH | サブパス配信時のパス |
| NEXT_PUBLIC_SITE_URL  | 公開サイトのオリジン |

### 本番ビルド

```bash
npm run build
```

静的ファイルは `out/` に出力されます。

## Storybook

```bash
npm run storybook
```

http://localhost:6006 でコンポーネントを確認できます。

## テスト・品質管理

```bash
npm run check
npm run test:coverage
npm run build-storybook
npx playwright install chromium
npm run test:e2e
```

ユニットテスト・コンポーネントテストでは、カード配置、パララックス計算、カード表示、作品詳細表示を検証しています。

E2Eテストでは、無限スクロール、操作方法の切り替え、レスポンシブ動作、キーボード操作、フォーカス管理などを検証しています。

GitHub Actionsでは、依存関係の監査、静的解析、型検査、テスト、Next.js・Storybookのビルドを自動実行しています。
