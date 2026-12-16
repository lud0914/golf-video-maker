# 자막 줄바꿈 미리보기: common.tsx의 wrap과 같은 규칙으로 body.json의 모든 자막을 두 줄로 나눠 보여 줍니다.
# 사용법 (작업 폴더에서): python3 sub_check.py   → "!!"가 붙은 줄은 22자를 넘음
# 어색한 곳은 대본 데이터의 자막 칸(세 번째 값)에 "\n"을 넣어 직접 나눔. 한 줄에 다 안 들어가면 문장을 두 자막으로 나눔
import json, re
NUM = re.compile(r'^(한|두|세|네|다섯|여섯|일곱|여덟|아홉|열|스무|서른|마흔|쉰|예순|일흔|여든|아흔|백|천|첫|그|이|저|몇|내|두세|[0-9.,]+[a-zA-Z%]*|.*(하나|둘|셋|넷|다섯|여섯|일곱|여덟|아홉|열|스물|십|백|천))[,.]?$')
UNIT = re.compile(r'^(번|타|홀|박자|개|명|미터|걸음|년|시간|가지|분|초|살|잔|장|사람|씨|m|타를|타입니다)')
def wrap(t, mx=22):
    if '\n' in t: return t.split('\n')
    if len(t) <= mx: return [t]
    best, cost = -1, 1e9
    for i in range(1, len(t) - 1):
        if t[i] != ' ': continue
        a, b = t[:i], t[i + 1:]
        pw, nw = a.split(' ')[-1], b.split(' ')[0]
        c = abs(len(a) - len(b))
        if re.search(r'[,.?!]$', a): c -= 12
        if NUM.match(pw.replace('"', '')) and not re.search(r'[,.?!]$', pw): c += 100
        if UNIT.match(nw.replace('"', '')): c += 100
        if len(a) > mx + 1 or len(b) > mx + 1: c += 50
        if len(a) < 5 or len(b) < 5: c += 30
        if c < cost: cost, best = c, i
    return [t] if best < 0 else [t[:best], t[best + 1:]]
if __name__ == '__main__':
    seg = json.load(open('body.json'))
    for k, units in seg.items():
        for u in units:
            sc = u[1]; sub = u[2] if len(u) > 2 and u[2] is not None else u[0]
            if sc[0] in ('cover', 'moral') or not sub: continue
            ls = wrap(sub)
            print(f"{k:4} " + "  /  ".join(ls) + ("  !!" if any(len(l) > 22 for l in ls) else ""))
