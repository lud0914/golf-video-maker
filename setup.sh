#!/usr/bin/env bash
# 힉스필드 샌드박스 초기 설정: bash <(curl -sL https://raw.githubusercontent.com/lud0914/golf-video-maker/main/setup.sh)
set -e
cd ~
if [ -d golf-video-maker/.git ]; then git -C golf-video-maker pull -q; else git clone -q https://github.com/lud0914/golf-video-maker.git; fi
mkdir -p ~/rv ~/ep2/ba ~/rv/public/e2
# 작업 중인 편집 파일을 덮어쓰지 않도록, 이미 있으면 건너뜀 (FORCE=1 이면 덮어씀)
if [ ! -f ~/rv/src/Root.tsx ] || [ "$FORCE" = 1 ]; then cp -r golf-video-maker/remotion/. ~/rv/; else echo "skip: ~/rv/src already exists (FORCE=1 to overwrite)"; fi
if [ ! -f ~/ep2/align.py ] || [ "$FORCE" = 1 ]; then cp golf-video-maker/scripts/* ~/ep2/; fi
[ -f ~/rv/public/NotoSansKR.ttf ] || curl -sL -o ~/rv/public/NotoSansKR.ttf "https://github.com/google/fonts/raw/main/ofl/notosanskr/NotoSansKR%5Bwght%5D.ttf"
cd ~/rv && [ -d node_modules ] || npm install --no-audit --no-fund
echo "ready: ~/rv (Remotion), ~/ep2 (scripts)"
