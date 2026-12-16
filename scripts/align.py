# 구간별 나레이션(ba/<구간>.mp3) 처리
#   - 말하기 속도를 초당 6.76 x 1.05 음절로 맞춰 ba/<구간>.wav 저장
#   - faster-whisper 단어 시간으로 문장별 시작·끝 계산 → bal.json (문장 시작은 말 사이 쉼에 맞춤, 2026-12-16)
#   - 아직 녹음이 없는 구간은 예상 길이의 무음 파일과 임시 시간을 만듦
# 사용법: python3 -u align.py b c1 c2 ...   (같은 폴더에서 두 개를 동시에 돌리지 말 것: bal.json을 서로 덮어씀)
import json, os, re, subprocess, sys
# 음성 인식이 "파쓰리"를 "파3"처럼 숫자로 적으면 음절 수가 줄어 자막 시각이 밀림 → 세기 전에 읽는 소리로 되돌림
def READ(w):
    for a, b in (("파3", "파쓰리"), ("파4", "파포"), ("파5", "파파이브")): w = w.replace(a, b)
    return w
from faster_whisper import WhisperModel

SEG = json.load(open('body.json'))
keys = sys.argv[1:]

def n(s):
    return sum(1 for c in s if '가' <= c <= '힣' or c.isdigit())

def dur(f):
    return float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f],
                                capture_output=True, text=True).stdout)

out = json.load(open('bal.json')) if os.path.exists('bal.json') else {}
m = None
for k in keys:
    src = f'ba/{k}.mp3'; dst = f'ba/{k}.wav'
    U = [u[0] for u in SEG[k]]; T = ''.join(U)
    if not os.path.exists(src):
        D = n(T) / 7.1 + 0.3 * len(U); acc = 0; res = []
        for u in U:
            res.append({"text": u, "s": round(acc, 2)}); acc += n(u) / 7.1 + 0.3
        for i in range(len(res)):
            res[i]["e"] = res[i + 1]["s"] if i + 1 < len(res) else D
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'lavfi', '-i', 'anullsrc=r=44100:cl=stereo', '-t', str(D), dst], check=True)
        out[k] = {"dur": D, "units": res, "placeholder": True}
        print(k, 'placeholder', round(D, 1)); continue

    o = subprocess.run(['ffmpeg', '-i', src, '-af', 'silencedetect=n=-35dB:d=0.15', '-f', 'null', '-'], capture_output=True, text=True).stderr
    s = [float(x) for x in re.findall(r'silence_start: ([\d.]+)', o)]
    e = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', o)]
    D = dur(src); S = sum(b - a for a, b in zip(s, e))
    tempo = 6.76 * 1.05 / (n(T) / (D - S))
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-af',
                    f'aresample=44100,atempo={tempo:.5f},silenceremove=start_periods=1:start_threshold=-45dB,'
                    'areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse',
                    '-ar', '44100', '-ac', '2', dst], check=True)
    if m is None:
        m = WhisperModel("small", compute_type="int8")
    segs, _ = m.transcribe(dst, language="ko", word_timestamps=True)
    W = [(float(w.start), w.word.strip(), float(w.end)) for sg in segs for w in sg.words]
    pos = []; c = 0
    for a, w, b in W:
        pos.append((c, a)); c += n(READ(w))
    TT = sum(n(u) for u in U); res = []; cum = 0
    gap = lambda q: W[q][0] - W[q - 1][2] if q > 0 else 9
    for u in U:
        st = cum * c / TT
        j = min(range(len(pos)), key=lambda q: abs(pos[q][0] - st))
        # 문장 시작은 말 사이 쉼에 맞춤: 예상 위치 앞뒤 6자 안에서 가장 긴 쉼 바로 뒤 낱말
        cand = [q for q in range(len(pos)) if abs(pos[q][0] - st) <= 6]
        if cand:
            # 앞 낱말이 마침표·물음표로 끝나면 문장 경계일 가능성이 커서 가산점
            b = max(cand, key=lambda q: (gap(q) + (0.5 if q > 0 and W[q - 1][1].endswith(('.', '?', '!')) else 0), -abs(pos[q][0] - st)))
            if gap(b) >= 0.12: j = b
        res.append({"text": u, "s": round(pos[j][1], 2)}); cum += n(u)
    res[0]["s"] = 0.0; D2 = dur(dst)
    for i in range(len(res)):
        res[i]["e"] = res[i + 1]["s"] if i + 1 < len(res) else D2
    out[k] = {"dur": D2, "units": res, "words": W}
    print(k, round(tempo, 3), round(D2, 2), [r["s"] for r in res])
json.dump(out, open('bal.json', 'w'), ensure_ascii=False)
