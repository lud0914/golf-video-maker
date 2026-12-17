# 녹음은 그대로 두고, bal.json에 저장된 whisper 낱말 시간으로 문장 시작만 다시 계산 (align.py와 같은 규칙)
# 사용법 (작업 폴더에서): python3 resnap.py   → 이어서 ep_build.py를 다시 돌림
import json
from readko import READ
B = json.load(open('body.json')); A = json.load(open('bal.json'))
n = lambda s: sum(1 for c in s if '가' <= c <= '힣' or c.isdigit())
for k, v in A.items():
    if k not in B or 'words' not in v: continue
    W = v['words']; U = [u[0] for u in B[k]]
    pos = []; c = 0
    for a, w, b in W: pos.append((c, a)); c += n(READ(w))
    TT = sum(n(READ(u)) for u in U); cum = 0; res = []
    gap = lambda q: W[q][0] - W[q - 1][2] if q > 0 else 9
    for u in U:
        st = cum * c / TT; j = min(range(len(pos)), key=lambda q: abs(pos[q][0] - st))
        cand = [q for q in range(len(pos)) if abs(pos[q][0] - st) <= 6]
        if cand:
            b = max(cand, key=lambda q: (gap(q) + (0.5 if q > 0 and W[q - 1][1].endswith(('.', '?', '!')) else 0), -abs(pos[q][0] - st)))
            if gap(b) >= 0.12: j = b
        res.append(round(pos[j][1], 2)); cum += n(READ(u))
    res[0] = 0.0
    old = [x['s'] for x in v['units']]
    for i, x in enumerate(v['units']):
        x['s'] = res[i]; x['e'] = res[i + 1] if i + 1 < len(res) else v['dur']
    d = [(i, o, r) for i, (o, r) in enumerate(zip(old, res)) if abs(o - r) > 0.05]
    if d: print(k, d)
json.dump(A, open('bal.json', 'w'), ensure_ascii=False)
