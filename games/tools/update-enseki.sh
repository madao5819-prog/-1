#!/bin/sh
# えんせきよけの最新版を、このサイトの enseki/ に写す。
# えんせきよけ本体はリポジトリ madao5819-prog/- のブランチ enseki-yoke-design にある（非公開）。
# 使い方（このリポジトリのいちばん上で）: sh games/tools/update-enseki.sh
set -eu
SRC_REPO=https://github.com/madao5819-prog/-
SRC_BRANCH=enseki-yoke-design
ROOT=$(cd "$(dirname "$0")/../.." && pwd)
TMP=$(mktemp -d)
git clone --quiet --depth 1 --branch "$SRC_BRANCH" "$SRC_REPO" "$TMP/src"
mkdir -p "$ROOT/enseki/vendor"
cp "$TMP/src/index.html" "$TMP/src/view3d.js" "$ROOT/enseki/"
cp "$TMP/src/vendor/three.min.js" "$TMP/src/vendor/three-LICENSE.txt" "$ROOT/enseki/vendor/"
echo "copied from $SRC_BRANCH @ $(git -C "$TMP/src" rev-parse --short HEAD)" > "$ROOT/enseki/VERSION.txt"
rm -r "$TMP/src"
rmdir "$TMP"
echo "enseki/ を更新しました。git add enseki && git commit && git push で公開されます。"
