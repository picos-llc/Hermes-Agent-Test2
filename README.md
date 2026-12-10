# Hermes-Agent-Test2

Discord だけでソフトウェアを開発する体験会（Part 2）用の開発リポジトリです。
GitHub Issue → ブランチ作成 → Pull Request → マージ → GitHub Pages 公開の一連の開発フローを、チャット上から進めるための基盤が整備されています。

- **公開 URL（GitHub Pages）**: https://picos-llc.github.io/Hermes-Agent-Test2/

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
├── docs/
│   └── index.html                # GitHub Pages 配信用エントリ（main ブランチ /docs）
├── CONTRIBUTING.md               # 開発ワークフロー・環境制約・運用ガイド
└── README.md
```

---

## GitHub Pages とワークフロー方針

- **配信方式**: `main` ブランチの `/docs` ディレクトリを GitHub Pages の公開ソースとして配信しています。
- **環境制約（Bot トークン権限）**:
  - 開発支援 Bot（`picos-agent-bot`）のトークンは `gist, read:org, repo` スコープのため、`.github/workflows/` の push や Pages 設定 API の変更は行えません。
  - そのため GitHub Actions による Pages デプロイではなく、`/docs` にビルド成果物や静的ファイルを配置して `main` へマージする運用を採用しています（Vite 等を導入する場合は `outDir: 'docs'` を推奨）。

---

## 開発運用ルール

詳細は [`CONTRIBUTING.md`](./CONTRIBUTING.md) を参照してください。

1. 作業はまず Issue を起票し、作業用ブランチを切って Pull Request（`Closes #<番号>` 付き）で `main` にマージする。
2. 開発が一段落したら、実際のディレクトリ構成に合わせて `README.md` を更新する。
3. Issue / Pull Request を作成した際や、GitHub Pages へのデプロイが完了した際は、URL を Discord スレッドへ共有する。
