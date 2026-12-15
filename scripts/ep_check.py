# 나레이션 자동 검수: align.py가 인식한 단어와 대본 문장을 나란히 보여 줍니다.
#   - 각 문장 시작 시각에 실제로 그 문장의 첫 단어가 들리는지 (자막 싱크)
#   - 대본과 다르게 들린 단어가 있는지 (발음 확인이 필요한 곳)
# 사용법 (작업 폴더에서): python3 ep_check.py o ppl c1 c2 ...
import json, sys
A = json.load(open('bal.json'))
for k in sys.argv[1:]:
    W = A[k].get('words', [])
    print('==', k, round(A[k]['dur'], 2), 'sec')
    for u in A[k]['units']:
        near = [w[1] for w in W if u['s'] - 0.01 <= w[0] < u['s'] + 1.6][:3]
        prev = [w for w in W if w[0] < u['s'] - 0.01][-1:]
        print(f"{u['s']:6.2f} | {u['text'][:18]:<18} | 들린 말: {' '.join(near)} | 직전: {prev}")
