# JINcale (AI Homework & Focus Hub)

JINcaleは、カレンダーと予定・学習タスクを一括管理するAI宿題管理＋集中タイマーアプリです。
拡張機能（DLC）システムを搭載し、ユーザーが好みの拡張機能を選択してオンにできるよう設計されています。

## 設計・デザインの特徴
UI/UXの構築に **Mantine UI (v7)** を採用しています。
無印良品のような「モノトーン＋差し色1色」のミニマルデザイン（フラット、広めの余白、細線）をテーマとし、シンプルかつ実用的なユーザー体験を目指しています。

---

## 開発環境のセットアップ

### 必要パッケージのインストール
Mantineおよび関連ライブラリをセットアップするため、以下のコマンドを実行します：

```bash
npm install @mantine/core @mantine/hooks postcss postcss-preset-mantine postcss-simple-vars
```

### 開発サーバーの起動
ローカル開発用のViteサーバーを立ち上げます：

```bash
npm run dev
```

### プロダクションビルド
デプロイ用の静的ファイルを生成します：

```bash
npm run build
```
