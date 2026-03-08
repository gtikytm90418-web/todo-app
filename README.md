# Todo App — Go + React フルスタック

## 技術スタック

| レイヤー | 技術 |
|----------|------|
| バックエンド | Go + Gin フレームワーク |
| データベース | SQLite3 |
| フロントエンド | React + TypeScript + Vite |

## ディレクトリ構造

```
todo-app/
├── backend/
│   ├── main.go        # Gin API サーバー
│   ├── go.mod
│   └── todos.db       # 自動生成される SQLite DB
└── frontend/
    ├── src/
    │   ├── App.tsx    # メインコンポーネント
    │   ├── App.css    # スタイル
    │   ├── api.ts     # APIクライアント
    │   └── main.tsx   # エントリーポイント
    ├── index.html
    ├── package.json
    └── vite.config.ts
```

## セットアップ

### 前提条件
- Go 1.21+
- Node.js 18+
- gcc（go-sqlite3 のビルドに必要）

### バックエンド起動

```bash
cd backend
go mod tidy
go run main.go
# → http://localhost:8080 で起動
```

### フロントエンド起動

```bash
cd frontend
npm install
npm run dev
# → http://localhost:5173 で起動
```

## API エンドポイント

| メソッド | パス | 説明 |
|----------|------|------|
| GET | /api/todos | 一覧取得 |
| POST | /api/todos | 新規作成 |
| PUT | /api/todos/:id | 更新（タイトル・完了状態） |
| DELETE | /api/todos/:id | 削除 |

## 機能

- ✅ タスクの追加・削除・完了切り替え
- ✅ タイトルのインライン編集（ダブルクリック）
- ✅ フィルター（すべて・未完了・完了済み）
- ✅ 進捗バー表示
- ✅ SQLite によるデータ永続化
- ✅ CORS 設定済み

## VSCode 推奨拡張機能

- **Go** (golang.go)
- **ESLint** (dbaeumer.vscode-eslint)
- **Prettier** (esbenp.prettier-vscode)
- **REST Client** (humao.rest-client) — APIテスト用
