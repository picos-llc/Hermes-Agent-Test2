# アイコンどこだっけ！？ (`Hermes-Agent-Test2`)

スマホのホーム画面（5ページ × 20個 = 計100個）にびっしり並んだクセ強架空アプリアイコンの中から、お題のアプリを連続で探し出す早押し＆位置記憶タイムアタックゲームです。

- **公開 URL（GitHub Pages）**: https://picos-llc.github.io/Hermes-Agent-Test2/

---

## 主な特徴

- **180種類のオリジナル架空アプリ**: 定番100種に加え、「ギャル」「エンジニア」「お笑い芸人」「高齢者」のスマホをイメージした専用アプリ80種を追加。あるある＆人に見られるとちょっと恥ずかしいアセットが満載
- **持ち主テーマ＆偏り配置**: 「おまかせ（ランダム）」または特定の持ち主（ギャル / エンジニア / 芸人 / 高齢者 / ごちゃ混ぜ）を選んでプレイ可能。選んだ持ち主のアプリや相性の良いカテゴリが濃いめに100個配置されるため、世界観と間違い探し難易度がアップ
- **選べる3つのステージ数＆最適ページ数**: 開始時に「サクッと（3ステージ・3ページ / 60個）」「ふつう（5ステージ・4ページ / 80個）」「やり込み（10ステージ・5ページ / 100個）」を選択でき、ステージ数ごとに自己ベストを保存
- **5ページ横スワイプのホーム画面**: スマホのタッチスワイプ（PCは矢印ボタン / キーボード `←` `→` / ページドット）でページ切り替え
- **1セット・配置固定**: 1セットごとに100個の配置が固定されるため、探しながら他のアイコンの場所を記憶しておくと後半ステージが爆速に
- **お手つきペナルティ＆タイムアタック**: 違うアイコンをタップすると `+1.5秒` のペナルティ。クリア後にランク判定（S/A/B/C）・ツッコミ図鑑・結果シェアコピーが可能
- **アプリ図鑑（コレクション）＆未発見優先出題**: 過去のプレイで探し出したアプリが図鑑に自動登録。配置・出題ともに図鑑未登録のアプリが優先されるため遊ぶほど図鑑が埋まり、持ち主・カテゴリ別フィルターや詳細ツッコミモーダルで閲覧可能

---

## 技術スタック

- **フロントエンド**: Vite + React + TypeScript + Tailwind CSS (`@tailwindcss/vite`) + `lucide-react`
- **ホスティング**: GitHub Pages（`main` ブランチの `/docs` ディレクトリを配信）

---

## ディレクトリ構成

```text
.
├── .github/
│   ├── ISSUE_TEMPLATE/
│   │   ├── bug_report.yml        # バグ報告用 Issue テンプレート
│   │   ├── config.yml            # Issue 作成画面設定
│   │   └── feature_request.yml   # 機能要望・改善提案用 Issue テンプレート
│   └── pull_request_template.md  # Pull Request テンプレート
├── docs/                         # Vite 本番ビルド出力（GitHub Pages 配信元）
├── src/
│   ├── components/
│   │   ├── AppIconGraphic.tsx    # 180種アプリアイコンSVGレンダラー
│   │   ├── CollectionView.tsx    # 発見済みアプリ図鑑（ネイティブ<dialog>モーダル）
│   │   ├── PhoneFrame.tsx        # 全画面共通スマホフレーム（430px × 820px）
│   │   ├── PlayView.tsx          # プレイ画面（100dvh収容・2秒お題モーダル）
│   │   ├── ResultView.tsx        # リザルト画面（画像シェア・ステージ別詳細）
│   │   └── TitleView.tsx         # 2段階タイトル画面（難易度・持ち主選択）
│   ├── data/
│   │   └── apps.ts               # 架空アプリ180個のデータ＆ツッコミ集
│   ├── App.tsx                   # 状態管理・画面オーケストレーション
│   ├── index.css                 # Tailwind CSS・color-scheme・dialog/scrollbar設定
│   ├── main.tsx
│   ├── types.ts
│   ├── utils/
│   │   ├── gameLogic.ts          # 偏り配置・未発見優先出題・ストレージ・ランク計算
│   │   └── resultImage.ts        # リザルト＋お題カードPNG画像生成
│   └── vite-env.d.ts
├── .gitignore
├── CONTRIBUTING.md               # 開発ワークフロー・環境制約・運用ガイド
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts                # base: '/Hermes-Agent-Test2/', outDir: 'docs'
└── README.md
```

---

## 開発コマンド

```bash
# 依存パッケージのインストール
npm install

# ローカル開発サーバー起動
npm run dev

# 型チェック & 本番ビルド（docs/ へ出力）
npm run build

# プレビュー確認
npm run preview
```

---

## 開発運用ルール

詳細は [`CONTRIBUTING.md`](./CONTRIBUTING.md) を参照してください。

1. 作業はまず Issue を起票し、作業用ブランチを切って Pull Request（`Closes #<番号>` 付き）で `main` にマージする。
2. 開発が一段落したら、実際のディレクトリ構成に合わせて `README.md` を更新する。
3. Issue / Pull Request を作成した際や、GitHub Pages へのデプロイが完了した際は、URL を Discord スレッドへ共有する。
