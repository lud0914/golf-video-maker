# 음성 인식 결과(숫자·영문)와 대본(한글 읽기)의 음절 수를 맞추기 위한 읽는 소리 변환 (2026-12-17)
# 예: "90 %" → "구십 퍼센트", "OK" → "오케이", "1m" → "일미터", "KDP"(캐디피 오인식) → "캐디피"
import re
D = "영일이삼사오육칠팔구"
def sino(n):
    n = int(n)
    if n == 0: return "영"
    out = ""; units = [(100000000, "억"), (10000, "만"), (1000, "천"), (100, "백"), (10, "십")]
    for u, w in units:
        q, n = divmod(n, u)
        if q:
            if u >= 10000: out += sino(q) + w
            else: out += ("" if q == 1 else D[q]) + w
    if n: out += D[n]
    return out
WORDS = [("OK", "오케이"), ("Ok", "오케이"), ("ok", "오케이"), ("KDP", "캐디피"), ("OB", "오비"), ("PGA", "피지에이"),
         ("파3", "파쓰리"), ("파4", "파포"), ("파5", "파파이브")]
def READ(w):
    for a, b in WORDS: w = w.replace(a, b)
    w = re.sub(r'(\d+)\s*cm', lambda m: sino(m.group(1)) + "센티미터", w)
    w = re.sub(r'(\d+)\s*m(?![a-z])', lambda m: sino(m.group(1)) + "미터", w)
    w = w.replace('%', '퍼센트')
    w = re.sub(r'(\d+)\.(\d+)', lambda m: sino(m.group(1)) + "점" + "".join(D[int(c)] for c in m.group(2)), w)
    w = re.sub(r'\d[\d,]*', lambda m: sino(m.group(0).replace(',', '')), w)
    return w
