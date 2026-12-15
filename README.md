# golf-video-maker

'카트안심리학' 골프 심리 영상 제작용 Remotion 편집 코드와 보조 스크립트입니다.
Claude 스킬 `golf-video-maker`가 힉스필드 샌드박스에서 이 저장소를 받아 사용합니다.

## 구성
- `remotion/` — Remotion 4 프로젝트 (자막 `common.tsx`, 본문 `Body.tsx`, 정리·CTA `Tail.tsx`, PPL `Ppl.tsx`, 섬네일 `Thumb.tsx`, 오프닝 예시 `Ep2Opening.tsx`)
- `scripts/` — 나레이션 속도·싱크(`align.py`), 타임라인 생성(`build_timeline.py`), 오프닝 오디오, 렌더·합치기(`render_and_join.sh`)
- `setup.sh` — 샌드박스 한 줄 설치

## 샌드박스 설치
```bash
bash <(curl -sL https://raw.githubusercontent.com/lud0914/golf-video-maker/main/setup.sh)
```
이미지·음성·타임라인 JSON·렌더 결과는 저장소에 올리지 않습니다(.gitignore).

## 에피소드 공통 방식 (4편부터)
화면 문구를 코드에 적지 않고 대본 데이터에서 읽습니다. 새 에피소드는 대본 데이터 파일 하나만 쓰면 됩니다.

- `remotion/src/Episode.tsx` — 장면 부품(이미지, 장 커버, 핵심 한 줄, 메신저, 영수증, 늘어나는 줄, 비교, 정리 타일, 셀프 체크, 공유 CTA, 엔딩, 섬네일)
- `remotion/src/EpPpl.tsx` — 조인성공 PPL. 브랜드 문구 "골프 조인 성공률 1위 / 조인성공"과 단서 "* 내부 회원 조사 결과"는 고정
- `remotion/src/RootEp.tsx`, `index_ep.ts` — 컴포지션 `EpOpening`, `EpPpl`, `EpBody`, `EpThumb`
- `scripts/ep_example_script_data.py` — 대본 데이터 예시(4편). `CONTENT`(화면 문구)와 `SEG`(나레이션·장면)만 바꿔 씀
- `scripts/ep_build.py` — 타임라인과 나레이션 합본 생성
- `scripts/ep_check.py` — 나레이션 문장·싱크 자동 검수
- `scripts/ep_render.sh` — 번들, 확인용 화면, 구간별 렌더, 이어 붙이기

```bash
mkdir -p ~/ep/<이름>/ba && cd ~/ep/<이름>
cp ~/golf-video-maker/scripts/ep_example_script_data.py script_data.py   # CONTENT, SEG 수정
python3 script_data.py                                    # body.json, ep_content.json, nr*.json
# 나레이션을 ba/<구간>.mp3 로, 이미지를 ~/rv/public/<dir>/ 로 받은 뒤
python3 ~/golf-video-maker/scripts/align.py o ppl c1 c2 c3 c4 c5 r s e
python3 ~/golf-video-maker/scripts/ep_check.py o ppl c1 c2 c3 c4 c5 r s e
python3 ~/golf-video-maker/scripts/ep_build.py o a 0.9
python3 ~/golf-video-maker/scripts/ep_build.py c1,c2,c3,c4,c5,r,s,e body 1.5
python3 ~/golf-video-maker/scripts/ep_build.py ppl
bash ~/golf-video-maker/scripts/ep_render.sh bundle && bash ~/golf-video-maker/scripts/ep_render.sh plan
```
`Body.tsx`, `Tail.tsx`, `Ep2Opening.tsx`, `Ppl.tsx`와 `build_timeline.py`, `render_and_join.sh`는 2편까지 쓰던 방식이며 참고용으로 남겨 둡니다.
