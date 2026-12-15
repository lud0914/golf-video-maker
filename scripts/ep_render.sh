#!/bin/bash
# 에피소드 공통 렌더 (Episode.tsx / EpPpl.tsx). RV 기본값 ~/rv
#   bash ep_render.sh bundle                      번들 만들기 (코드·이미지·타임라인이 바뀌면 다시)
#   bash ep_render.sh still <Comp> <frame>...     확인용 화면 뽑기 → out/st/<Comp>_<frame>.jpg
#   bash ep_render.sh plan                        구간별 렌더 명령 출력 (본문은 1,700프레임 안팎으로 나눔)
#   bash ep_render.sh part <이름> <Comp> <from> <to> [동시작업수]   구간 하나 렌더 → out/<이름>.mp4 (소리 없음)
#   bash ep_render.sh join <결과파일명>           op, ppl, b1.. 을 이어 붙이고 나레이션을 입힘
# 힉스필드 샌드박스: 백그라운드 작업은 15분 제한 → part를 여러 개 동시에(size xl, 4코어) 돌리고 sleep 55 이내로 확인.
set -e; SELF=$(readlink -f "$0")
RV=${RV:-~/rv}; cd $RV; mkdir -p out/st
DIR=$(python3 -c "import json;print(json.load(open('src/ep_content.json'))['dir'])")
tot() { python3 -c "import json;print(json.load(open('src/$1_tl.json'))['total'])"; }
pplf() { python3 -c "import json;print(round((0.4+json.load(open('src/ppl_tl.json'))['dur']+0.9)*30))"; }
case "$1" in
  bundle) rm -rf bundle && npx remotion bundle src/index_ep.ts --out-dir bundle > out/bundle.log 2>&1 && echo bundled ;;
  still) C=$2; shift 2; for f in "$@"; do npx remotion still bundle $C out/st/${C}_$f.jpg --frame=$f --image-format=jpeg --jpeg-quality=80 --scale=0.4 >> out/still.log 2>&1; done; echo stills-done ;;
  plan)
    A=$(tot a); B=$(tot body); P=$(pplf); N=$(( (B + 1699) / 1700 )); S=$(( (B + N - 1) / N ))
    echo "bash ep_render.sh part op EpOpening 0 $((A - 1))"; echo "bash ep_render.sh part ppl EpPpl 0 $((P - 1))"
    for i in $(seq 1 $N); do F=$(( (i - 1) * S )); T=$(( i * S - 1 )); [ $T -ge $B ] && T=$((B - 1)); echo "bash ep_render.sh part b$i EpBody $F $T"; done ;;
  part) npx remotion render bundle $3 out/$2_tmp.mp4 --frames=$4-$5 --codec=h264 --crf=18 --muted --concurrency=${6:-1} > out/$2.log 2>&1 \
        && mv out/$2_tmp.mp4 out/$2.mp4 && echo OK-$2 >> out/done.txt || echo FAIL-$2 >> out/done.txt ;;
  join)
    PD=$(python3 -c "print($(pplf)/30)")   # out으로 들어가기 전에 계산 (src/ 상대 경로)
    cd out; : > list.txt; for f in op ppl $(ls b[0-9]*.mp4 | sed 's/.mp4//' | sort -V); do echo "file '$f.mp4'" >> list.txt; done
    ffmpeg -v error -y -f concat -safe 0 -i list.txt -c copy video.mp4          # 다시 인코딩하지 않음
    ffmpeg -v error -y -i ../public/$DIR/ppl.wav -af "adelay=400|400,apad,atrim=0:$PD" -ar 44100 -ac 2 ppla.wav
    ffmpeg -v error -y -i ../public/$DIR/a.wav -i ppla.wav -i ../public/$DIR/body.wav -filter_complex "[0][1][2]concat=n=3:v=0:a=1" -ar 44100 -ac 2 audio.wav
    ffmpeg -v error -y -i video.mp4 -i audio.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -movflags +faststart $2
    echo "video $(ffprobe -v error -show_entries format=duration -of csv=p=0 video.mp4)  audio $(ffprobe -v error -show_entries format=duration -of csv=p=0 audio.wav)  (차이 0.05초 이내여야 함)" ;;
  *) sed -n 2,8p "$SELF" ;;
esac
