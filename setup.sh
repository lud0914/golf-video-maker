#!/usr/bin/env bash
# 힉스필드 샌드박스 초기 설정: bash <(curl -sL https://raw.githubusercontent.com/lud0914/golf-video-maker/main/setup.sh)
set -e
cd ~
if [ -d golf-video-maker/.git ]; then git -C golf-video-maker pull -q; else git clone -q https://github.com/lud0914/golf-video-maker.git; fi
mkdir -p ~/rv ~/ep2/ba ~/rv/public/e2
cp -r golf-video-maker/remotion/. ~/rv/
cp golf-video-maker/scripts/* ~/ep2/
[ -f ~/rv/public/NotoSansKR.ttf ] || curl -sL -o ~/rv/public/NotoSansKR.ttf "https://github.com/google/fonts/raw/main/ofl/notosanskr/NotoSansKR%5Bwght%5D.ttf"
cd ~/rv && [ -d node_modules ] || npm install --no-audit --no-fund
echo "ready: ~/rv (Remotion), ~/ep2 (scripts)"
