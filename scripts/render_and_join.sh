#!/bin/bash
# Remotion으로 구간별 렌더 → ffmpeg로 이어 붙여 최종 영상 만들기
# 주의: Higgsfield 샌드박스의 백그라운드 작업은 15분 제한 → 한 번 실행에 렌더 하나씩(본문은 절반씩) 돌리세요.
#   bash render_and_join.sh opening | ppl | bodyA | bodyB | tail | join
set -e
cd ~/rv
R="npx remotion render src/index.ts"
OPT="--concurrency=100% --codec=h264 --crf=18"
BT=$(python3 -c "import json;print(json.load(open('src/body_tl.json'))['total'])")
HALF=$((BT / 2))

case "$1" in
  opening) $R Ep2Opening out/op_tmp.mp4 $OPT && mv out/op_tmp.mp4 out/opening.mp4 ;;   # 소리 포함
  ppl)     $R Ep2Ppl out/ppl_tmp.mp4 $OPT && mv out/ppl_tmp.mp4 out/ppl.mp4 ;;           # 소리 포함
  bodyA)   $R Ep2Body out/bA_tmp.mp4 --frames=0-$((HALF - 1)) $OPT --muted && mv out/bA_tmp.mp4 out/bA.mp4 ;;
  bodyB)   $R Ep2Body out/bB_tmp.mp4 --frames=$HALF-$((BT - 1)) $OPT --muted && mv out/bB_tmp.mp4 out/bB.mp4 ;;
  tail)    $R Ep2Tail out/tail_tmp.mp4 $OPT --muted && mv out/tail_tmp.mp4 out/tail.mp4 ;;
  join)
    cd out
    ffmpeg -v error -y -i opening.mp4 -an -c copy opv.mp4
    ffmpeg -v error -y -i opening.mp4 -vn -ac 2 -ar 44100 opa.wav
    ffmpeg -v error -y -i ppl.mp4 -an -c copy pplv.mp4
    ffmpeg -v error -y -i ppl.mp4 -vn -ac 2 -ar 44100 ppla.wav
    printf "file 'opv.mp4'\nfile 'pplv.mp4'\nfile 'bA.mp4'\nfile 'bB.mp4'\nfile 'tail.mp4'\n" > list.txt
    ffmpeg -v error -y -f concat -safe 0 -i list.txt -c copy video.mp4      # 다시 인코딩하지 않음
    ffmpeg -v error -y -i opa.wav -i ppla.wav -i ../public/e2/body.wav -i ../public/e2/tail.wav \
      -filter_complex "[0][1][2][3]concat=n=4:v=0:a=1" -ar 44100 audio.wav
    ffmpeg -v error -y -i video.mp4 -i audio.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k \
      -shortest -movflags +faststart final.mp4
    # 영상·소리 길이 차이가 0.05초 이내인지 확인
    ffprobe -v error -show_entries format=duration -of csv=p=0 video.mp4
    ffprobe -v error -show_entries format=duration -of csv=p=0 audio.wav
    ;;
esac
