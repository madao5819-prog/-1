# ミニゲーム集

友達に配るゲーム一覧のページ。iPhoneのSafariで開いて「ホーム画面に追加」すると、アプリのように遊べる。

- 公開URL: https://madao5819-prog.github.io/-1/games/
- 置き場所: リポジトリ `madao5819-prog/-1` の `gh-pages` ブランチ、`games/` フォルダ（push すると1〜2分で公開される）

## ファイル

| ファイル | 中身 |
|---|---|
| `index.html` | 一覧画面と、ゲームを開く画面（上に「← 一覧へ」のバーが付く） |
| `games.js` | ゲームの一覧。ここを書き換えるとゲームが増える |
| `manifest.webmanifest`・`icon-*.png`・`apple-touch-icon.png` | ホーム画面に置いたときの名前とアイコン |
| `icons/` | ゲームごとのアイコン（自前のアイコンがないゲーム用） |
| `tools/update-enseki.sh` | えんせきよけの最新版（画像も）を `../enseki/` に写し、相手の写真（ビールよけの `face.jpg`）を入れる |

## ゲームの足し方

1. ゲームを `gh-pages` の新しいフォルダ（例: `/newgame/`）に置く。ゲームは `index.html` を開けば動く形にする。
2. `games.js` の `window.GAMES` に1かたまり足す（`id`・`name`・`desc`・`url`・`icon`・`color`・`added`）。`url` は `../newgame/` のように書く。
3. push する。`added` から14日間は「NEW」が付く。

ゲームの画面は一覧ページの中（iframe）で開くので、ゲーム側に「戻る」ボタンを作る必要はない。上と下の安全領域（ノッチ・ホームバー）は一覧ページ側で空けている。

## 更新の仕方

一覧の下に「🔄 最新版にする」ボタンがある。押すと、保存されている古いファイル（Cache Storage とブラウザのキャッシュ）を捨てて、一覧と全ゲームのファイル（各ゲームの `index.html` が読み込む script・link・img）を取り直してから開き直す。ベスト記録や写真は localStorage にあるので消えない。


- **ビールよけ**: `/-1/` をそのまま開いているので、ビールよけ側で公開すれば一覧からも自動で最新になる（2026-12-25に3D版へ差し替え済み。2D版は `/-1/2d/`）。
- **えんせきよけ**: 本体は非公開リポジトリ `madao5819-prog/-`（ブランチ `enseki-yoke-design`）。更新したら、このリポジトリのいちばん上で `sh games/tools/update-enseki.sh` を実行して push する。どの版を写したかは `enseki/VERSION.txt` に残る。相手の写真はビールよけの `face.jpg` を `enseki/partner.jpg` に写して使う（ビールよけの写真を変えたら、このスクリプトをもう一度実行）。えんせきよけを別の場所で公開するようになったら、`games.js` の `url` をその場所に変えるだけでよい。
- **アプリの名前やアイコン**: `manifest.webmanifest` と `index.html` の `apple-mobile-web-app-title`・`<title>`・`<h1>` を変える。すでにホーム画面に置いた人は、置き直すと新しい名前・アイコンになる。
