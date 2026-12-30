#!/usr/bin/env bash
set -euo pipefail
revision=$(cat out/revision)
[[ "$revision" =~ ^[0-9a-f]{16}$ ]]
dest=$(mktemp -d)
git init -q -b weather-web "$dest"
git -C "$dest" remote add origin https://github.com/Legitti/Weather-by-Legitti.git
if git -C "$dest" ls-remote --exit-code origin refs/heads/weather-web >/dev/null; then
 git -C "$dest" fetch -q --depth=1 origin weather-web
 git -C "$dest" checkout -q -B weather-web FETCH_HEAD
fi
mkdir -p "$dest/build/$revision"
cp out/web/* "$dest/build/$revision/"
cp out/revision "$dest/current.txt"
printf "v%s" "$(python3 -c 'import json;print(json.load(open("out/web/version.json"))["version"])')" > "$dest/release.txt"
git -C "$dest" add release.txt current.txt "build/$revision"
git -C "$dest" diff --cached --quiet && exit 0
git -C "$dest" commit -qm "Deploy Weather by Legitti web $revision"
git -C "$dest" push origin HEAD:weather-web
