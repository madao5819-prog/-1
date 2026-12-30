#!/bin/sh
# えんせきよけの最新版を、このサイトの enseki/ に写す。
# えんせきよけ本体はリポジトリ madao5819-prog/- のブランチ enseki-yoke-design にある（非公開）。
# 写したあと、相手の写真（ビールよけの face.jpg）とリンクの設定を入れる。
# 使い方（このリポジトリのいちばん上で）:
#   sh games/tools/update-enseki.sh "えんせきよけ：〇〇できるようになりました" ["えんせきよけ：〇〇"...]
# 引数は遊ぶ人向けの「変わった点」（1つ以上必須）。games/changes.js に足され、最新版にしたあと一覧に出る。
set -eu
if [ $# -eq 0 ]; then
  echo "変わった点を1つ以上、引数で書いてください。例:"
  echo '  sh games/tools/update-enseki.sh "えんせきよけ：〇〇できるようになりました"'
  exit 1
fi
SRC_REPO=https://github.com/madao5819-prog/-
SRC_BRANCH=enseki-yoke-design
ROOT=$(cd "$(dirname "$0")/../.." && pwd)
TMP=$(mktemp -d)
git clone --quiet --depth 1 --branch "$SRC_BRANCH" "$SRC_REPO" "$TMP/src"
mkdir -p "$ROOT/enseki/vendor"
cp "$TMP/src/index.html" "$TMP/src/view3d.js" "$ROOT/enseki/"
# 車・家・木などの立体モデル（なくなったファイルが残らないように、入れ替える）
if [ -d "$TMP/src/models" ]; then
  rm -rf "$ROOT/enseki/models"
  mkdir "$ROOT/enseki/models"
  cp "$TMP"/src/models/*.js "$ROOT/enseki/models/"
fi
# 画像（face.jpg など）もいっしょに写す
for f in "$TMP"/src/*.jpg "$TMP"/src/*.png; do [ -e "$f" ] && cp "$f" "$ROOT/enseki/"; done
cp "$TMP/src/vendor/three.min.js" "$TMP/src/vendor/three-LICENSE.txt" "$ROOT/enseki/vendor/"
# 友達用の設定：相手の写真をビールよけと同じ顔写真にし、「タイムを送る」のリンクを一覧ページにする
cp "$ROOT/face.jpg" "$ROOT/enseki/partner.jpg"
CONFIG='<script>window.GAME_CONFIG = {"partner": "partner.jpg", "shareUrl": "https://madao5819-prog.github.io/-1/games/#enseki"};</script>'
grep -c '<body>' "$ROOT/enseki/index.html" | grep -qx 1 || { echo "<body> が1つではないので設定を入れられません"; exit 1; }
sed -i "s|<body>|<body>\n$CONFIG|" "$ROOT/enseki/index.html"
echo "copied from $SRC_BRANCH @ $(git -C "$TMP/src" rev-parse --short HEAD)" > "$ROOT/enseki/VERSION.txt"
rm -r "$TMP/src"
rmdir "$TMP"
python3 "$ROOT/games/tools/add-change.py" "$@"
echo "enseki/ を更新しました。git add enseki games/changes.js && git commit && git push で公開されます。"
