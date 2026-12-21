# 에피소드 공통 타임라인 만들기 (Episode.tsx / EpPpl.tsx용)
# 작업 폴더에 body.json(대본·장면), ep_content.json(화면 문구), bal.json(align.py 결과), ba/<구간>.wav 가 있어야 합니다.
# 사용법 (작업 폴더에서):
#   python3 ep_build.py o a 0.9                          오프닝  → $RV/src/a_tl.json,    $RV/public/<dir>/a.wav
#   python3 ep_build.py c1,c2,c3,c4,c5,r,s,e body 1.5    본문    → $RV/src/body_tl.json, $RV/public/<dir>/body.wav
#   python3 ep_build.py ppl                              PPL     → $RV/src/ppl_tl.json,  $RV/public/<dir>/ppl.wav
# 실행할 때마다 ep_content.json도 $RV/src로 복사합니다. RV 기본값은 ~/rv, <dir>은 ep_content.json의 "dir".
#
# body.json 항목: [나레이션, 장면] 또는 [나레이션, 장면, 자막]
#   자막을 따로 주면 화면에는 그 문구가 나옵니다(나레이션 "삼십만 원" → 자막 "30만 원"). ""이면 자막 없음.
#   cover, moral 장면은 같은 문구가 화면에 크게 나오므로 자막을 넣지 않습니다.
import json, os, shutil, subprocess, sys

RV = os.path.expanduser(os.environ.get('RV', '~/rv'))
SEG = json.load(open('body.json')); A = json.load(open('bal.json')); CONTENT = json.load(open('ep_content.json'))
PUB = f"{RV}/public/{CONTENT['dir']}"; os.makedirs(PUB, exist_ok=True)
shutil.copy('ep_content.json', f'{RV}/src/ep_content.json')

if sys.argv[1] == 'ppl':
    a = A['ppl']
    json.dump({"units": a['units'], "dur": a['dur']}, open(f'{RV}/src/ppl_tl.json', 'w'), ensure_ascii=False)
    shutil.copy('ba/ppl.wav', f'{PUB}/ppl.wav')
    print('ppl frames', round((0.4 + a['dur'] + 0.9) * 30)); sys.exit()

order = sys.argv[1].split(','); kind = sys.argv[2]; TAIL = float(sys.argv[3]) if len(sys.argv) > 3 else 1.0

# ---- 자막 나누기 ----
# 대본 데이터 자막 칸의 " / "가 조각 경계. 없으면 sub_chunks가 나눔
import math, re as _re
NUMEND = _re.compile(r'[0-9만천억여]$'); UNIT = _re.compile(r'^([0-9]|원|곳|명|년|배|분|시|%|~|퍼센트|살|개|장|홀)')
def _score(toks, i, ideal):
    a, b = toks[i - 1], toks[i]; L = len(' '.join(toks[:i]))
    sc = abs(L - ideal)
    if a.endswith((',', '.', '?', '!')): sc -= 8
    if NUMEND.search(a) and UNIT.search(b): sc += 40      # "15만 원", "3만 7,500원" 붙여 두기
    if len(a) == 1: sc += 14                               # "한 가지", "두 번" 같은 한 글자 낱말 뒤에서 끊지 않기
    if len(b) == 1: sc += 6
    return sc
def split_sub(t, mx=24):
    out = []; r = t.strip()
    while len(r) > mx + 2:
        toks = r.split(' '); m = math.ceil(len(r) / mx); ideal = len(r) / m
        cands = [i for i in range(1, len(toks)) if len(' '.join(toks[:i])) <= mx + 2]
        if not cands: break
        i = min(cands, key=lambda q: _score(toks, q, ideal))
        out.append(' '.join(toks[:i])); r = ' '.join(toks[i:])
    out.append(r); return out

# 자막 조각 (2026-12-17 수정, 사용자 지정): 한 조각 = 화면에 함께 뜨는 최대 두 줄.
#   " / "가 있으면 그 경계대로, "\n"이 있거나 46자 이하이면 문장 전체를 한 번에(두 줄),
#   더 길면 문장(. ? !) 경계 → 쉼표 경계 순서로만 나눔. 한 줄씩 잘라 넘기면 "~이 / 정도는"처럼 말 중간에서 끊김
def sub_chunks(sub, mx=46):
    if ' / ' in sub: return [x.strip() for x in sub.split(' / ')]
    if '\n' in sub or len(sub) <= mx: return [sub]
    for pat in (r'(?<=[.?!])\s+', r'(?<=,)\s+'):
        segs = _re.split(pat, sub); out = []; cur = ''
        for g in segs:
            if cur and len(cur) + 1 + len(g) > mx: out.append(cur); cur = g
            else: cur = (cur + ' ' + g).strip()
        out.append(cur)
        if all(len(o) <= mx for o in out) and len(out) > 1: return out
    return split_sub(sub, 22)
from readko import READ
def nn(x): x = READ(x); return sum(1 for c in x if '가' <= c <= '힣' or c.isdigit())
def chunk_times(words, s, e, parts):
    """문장(s~e, 구간 기준 초) 안의 whisper 낱말 시작 시간에 자막 조각 경계를 맞춤"""
    ws = [w for w in words if s - 0.05 <= w[0] < e - 0.05]
    if len(parts) == 1 or len(ws) < 2: return [s] + [s + (e - s) * k / len(parts) for k in range(1, len(parts))]
    cum = []; c = 0
    for w in ws: cum.append(c); c += nn(w[1])
    tot = sum(nn(p) for p in parts); acc = 0; ts = [s]
    for p in parts[:-1]:
        acc += nn(p); tgt = acc / tot * c
        j = min(range(len(ws)), key=lambda q: abs(cum[q] - tgt))
        ts.append(max(ws[j][0], ts[-1] + 0.4))
    return ts

FPS = 30; LEAD = 0.3; GAP = 0.8
fr = lambda s: int(round(s * FPS))
t = LEAD; scenes = []; subs = []; parts = []
for k in order:
    a = A[k]; base = t
    if len(a["units"]) != len(SEG[k]): sys.exit(f'{k}: bal.json과 body.json의 문장 수가 다릅니다. align.py를 다시 돌리세요')
    for u, item in zip(a["units"], SEG[k]):
        txt, sc = item[0], item[1]; sub = item[2] if len(item) > 2 else txt
        s = base + u["s"]; e = base + u["e"]
        if sc[0] not in ("cover", "moral") and sub:
            parts_ = sub_chunks(sub); ts = chunk_times(a.get("words", []), u["s"], u["e"], parts_)
            for q, ptxt in enumerate(parts_):
                ss = base + ts[q]; ee = base + ts[q + 1] if q + 1 < len(ts) else e
                subs.append({"start": fr(ss), "end": fr(ee), "text": ptxt})
        sp = {"type": sc[0], "args": sc[1:], "start": fr(s), "seg": k}
        prev = scenes[-1] if scenes else None
        same = prev and prev["seg"] == k and prev["type"] == sp["type"] and (
            (sp["type"] == "img" and prev["args"][0] == sp["args"][0]) or (sp["type"] != "img" and prev["args"] == sp["args"]))
        if same:  # 같은 장면이 이어지면 합치고, 문장 시작 시점을 keys로 남김(구도 전환·단계별 등장)
            prev.setdefault("keys", [[0, prev["args"][1] if prev["type"] == "img" else None]]).append(
                [sp["start"] - prev["start"], sc[2] if sp["type"] == "img" else None])
        else:
            if sp["type"] == "img": sp["keys"] = [[0, sc[2]]]
            scenes.append(sp)
    parts.append((base, k)); t = base + a["dur"] + GAP
total = fr(t - GAP + TAIL); scenes[0]["start"] = 0
for i, sc in enumerate(scenes):
    sc["dur"] = (scenes[i + 1]["start"] if i + 1 < len(scenes) else total) - sc["start"]
for i, s in enumerate(subs):
    if i + 1 < len(subs): s["end"] = min(s["end"], subs[i + 1]["start"])
inp = []; flt = []
for j, (b, k) in enumerate(parts):
    inp += ['-i', f'ba/{k}.wav']; flt.append(f'[{j}]adelay={int(b * 1000)}|{int(b * 1000)}[a{j}]')
mix = ''.join(f'[a{j}]' for j in range(len(parts)))
tailf = (f'amix=inputs={len(parts)}:normalize=0,' if len(parts) > 1 else 'anull,') + f'apad,atrim=0:{total / FPS}'
subprocess.run(['ffmpeg', '-v', 'error', '-y'] + inp + ['-filter_complex', ';'.join(flt) + ';' + mix + tailf, '-ar', '44100', '-ac', '2', f'{PUB}/{kind}.wav'], check=True)
json.dump({"total": total, "scenes": scenes, "subs": subs}, open(f'{RV}/src/{kind}_tl.json', 'w'), ensure_ascii=False)
print(kind, total, 'frames', round(total / 30, 1), 'sec', [(p[1], round(p[0], 1)) for p in parts])
