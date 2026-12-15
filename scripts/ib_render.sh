#!/bin/bash
# 골프의 이면 렌더 (Ibyeon.tsx). 샌드박스 4코어에서 1초에 약 1.75프레임/작업 → 한 조각 891프레임(약 8.5분)으로 나눠 4개씩 동시에.
# 백그라운드 작업은 15분 제한이라 조각을 더 크게 하지 않음. 이미 만든 조각은 건너뜀.
#   bash ib_render.sh 1 2 3 4   →  out/ib/q1.mp4 …  (N은 ib_tl.json의 total)
cd ~/rv; N=$(python3 -c "import json;print(json.load(open('src/ib_tl.json'))['total'])"); S=891
r(){ i=$1; F=$(( (i-1)*S )); T=$(( i*S-1 )); [ $F -ge $N ] && return; [ $T -ge $N ] && T=$((N-1)); [ -f out/ib/q$i.mp4 ] && return
  npx remotion render bundle_ib Ib out/ib/q${i}_tmp.mp4 --frames=$F-$T --codec=h264 --crf=18 --muted --concurrency=1 > out/ib/q$i.log 2>&1 && mv out/ib/q${i}_tmp.mp4 out/ib/q$i.mp4 && echo OK-q$i >> out/ib/done.txt || echo FAIL-q$i >> out/ib/done.txt; }
mkdir -p out/ib; for i in "$@"; do r $i & done; wait
# 이어 붙이기: cd out/ib && ls q*.mp4 | sort -V | sed "s/^/file '/;s/$/'/" > list.txt && ffmpeg -f concat -safe 0 -i list.txt -c copy video.mp4
#   && ffmpeg -i video.mp4 -i ../../public/<dir>/ib.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart <결과>.mp4
