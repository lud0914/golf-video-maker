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
