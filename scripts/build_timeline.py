# bal.json(문장 시간) + body.json(장면 계획) → Remotion 타임라인 JSON + 이어 붙인 나레이션 wav
# 사용법:
#   본문     python3 build_timeline.py b,c1,c2,c3,c4,c5 body   → rv/src/body_tl.json, rv/public/e2/body.wav
#   마무리   python3 build_timeline.py c6,r,s,e tail           → rv/src/tail_tl.json, rv/public/e2/tail.wav
#
# 나레이션 단어에 맞춰 움직이는 그래픽(MARKS)은 body.json의 "_marks"에 적습니다. 예:
#   "_marks": {"c2": {"count": ["하나", "둘", "일곱"], "bogey": ["보기요"]},
#              "c4": {"swing": {"after": "스윙", "words": ["한", "두", "세", "네", "다섯"], "img": "b7.png"}}}
import json, subprocess, sys

SEG = json.load(open('body.json')); A = json.load(open('bal.json'))
order = sys.argv[1].split(','); kind = sys.argv[2]
FPS = 30; LEAD = 0.3; GAP = 0.8; TAIL = 1.0 if kind == "body" else 1.5
fr = lambda s: int(round(s * FPS)); RV = '/home/user/rv'

def wt(k, words):  # 단어 목록의 시작 시간(순서대로 처음 나오는 것)
    W = A[k]['words']; out = []; i = 0
    for target in words:
        while i < len(W) and not W[i][1].startswith(target): i += 1
        out.append(W[i][0]); i += 1
    return out

MARK = {}
for k, spec in SEG.get("_marks", {}).items():
    if k not in order: continue
    MARK[k] = {}
    for name, v in spec.items():
        if isinstance(v, dict):  # swing 형식
            MARK[k][name] = wt(k, [v["after"]] + v["words"])[1:]
        elif name == "bogey":
            MARK[k][name] = wt(k, v)[0]
        else:
            MARK[k][name] = wt(k, v)

t = LEAD; scenes = []; subs = []; parts = []
for k in order:
    a = A[k]; base = t
    for i, (u, (txt, sc)) in enumerate(zip(a["units"], SEG[k])):
        s = base + u["s"]; e = base + u["e"]
        if sc[0] != "cover":  # 커버는 제목이 화면에 크게 나오므로 자막 생략
            subs.append({"start": fr(s), "end": fr(e), "text": txt})
        sp = {"type": sc[0], "args": sc[1:], "start": fr(s), "seg": k}
        prev = scenes[-1] if scenes else None
        same = prev and prev["seg"] == k and prev["type"] == sp["type"] and (
            (sp["type"] == "img" and prev["args"][0] == sp["args"][0]) or (sp["type"] != "img" and prev["args"] == sp["args"]))
        if same:  # 같은 장면이 이어지면 합치고 문장 시작 시점을 keys로(구도 전환·단계별 등장)
            prev.setdefault("keys", [[0, prev["args"][1] if prev["type"] == "img" else None]]).append(
                [sp["start"] - prev["start"], sc[2] if sp["type"] == "img" else None])
        else:
            if sp["type"] == "img": sp["keys"] = [[0, sc[2]]]
            scenes.append(sp)
    spec = SEG.get("_marks", {}).get(k, {})
    for name, v in MARK.get(k, {}).items():
        img = spec[name].get("img") if isinstance(spec[name], dict) else None
        for sc in scenes:
            hit = (img and sc["type"] == "img" and sc["args"][0] == img) or (not img and sc["type"] == "score")
            if sc["seg"] == k and hit:
                sc.setdefault("marks", {})[name] = [fr(base + x) - sc["start"] for x in v] if isinstance(v, list) else fr(base + v) - sc["start"]
    parts.append((base, k)); t = base + a["dur"] + GAP

total = fr(t - GAP + TAIL); scenes[0]["start"] = 0
for i, sc in enumerate(scenes):
    sc["dur"] = (scenes[i + 1]["start"] if i + 1 < len(scenes) else total) - sc["start"]

inp = []; flt = []
for j, (b, k) in enumerate(parts):
    inp += ['-i', f'ba/{k}.wav']; flt.append(f'[{j}]adelay={int(b * 1000)}|{int(b * 1000)}[a{j}]')
subprocess.run(['ffmpeg', '-v', 'error', '-y'] + inp + ['-filter_complex', ';'.join(flt) + ';' + ''.join(f'[a{j}]' for j in range(len(parts)))
                + f'amix=inputs={len(parts)}:normalize=0,apad,atrim=0:{total / FPS}', '-ar', '44100', '-ac', '2',
                f'{RV}/public/e2/{kind}.wav'], check=True)
json.dump({"total": total, "scenes": scenes, "subs": subs}, open(f'{RV}/src/{kind}_tl.json', 'w'), ensure_ascii=False)
print(kind, total, round(total / 30, 1), MARK)
