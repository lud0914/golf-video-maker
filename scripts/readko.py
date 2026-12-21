# 자막 시각 계산용: 숫자·영문 약어를 읽는 소리로 바꿔 음절 수를 맞춤 (ep_build.py가 import)
import re
D = "영일이삼사오육칠팔구"
def _sino(n):
    if n == 0: return "영"
    out = ""; units = [(100000000, "억"), (10000, "만")]
    def small(x):
        s = ""
        for v, u in ((1000, "천"), (100, "백"), (10, "십")):
            q = x // v; x %= v
            if q: s += ("" if q == 1 else D[q]) + u
        if x: s += D[x]
        return s
    for v, u in units:
        q = n // v; n %= v
        if q: out += small(q) + u
    return out + small(n)
ABBR = {"OB": "오비", "PK": "피케이", "N분의": "엔분의"}
def READ(t):
    for a, b in ABBR.items(): t = t.replace(a, b)
    t = re.sub(r"(\d[\d,]*)", lambda m: _sino(int(m.group(1).replace(",", ""))), t)
    return t
if __name__ == "__main__":
    print(READ("8만 5천 원, 100타, OB, 340,000원, 10년째"))
