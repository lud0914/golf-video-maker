#!/bin/bash
# 크레딧 없는 버전: 정리 나레이션에서 "미스샷은 남 탓하는 사람." 구절을 잘라냄
# (11.73초 ~ 13.85초 구간 삭제. 앞뒤 무음 0.73초는 남겨 자연스럽게 이어지도록)
set -e
cd ~/ep2  # 작업 폴더
ffmpeg -v error -y -i ba/r.wav -filter_complex \
  "[0]atrim=0:11.73,asetpts=N/SR/TB[a];[0]atrim=start=13.85,asetpts=N/SR/TB[b];[a][b]concat=n=2:v=0:a=1,afade=t=in:st=0:d=0.01" \
  -b:a 192k ba/rx.mp3
python3 align.py rx
