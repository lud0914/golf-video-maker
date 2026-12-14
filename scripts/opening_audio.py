# 오프닝 나레이션 처리
# 1) Higgsfield elevenlabs_v4(Orion)로 받은 raw.mp3의 말하기 속도를 지난 영상과 같게 맞춤
#    (지난 영상 본문 속도 = 초당 6.76음절 x 1.05)
# 2) faster-whisper로 단어 시간을 뽑아 문장별 시작·끝 시간(op_units.json) 생성
import json, re, subprocess
from faster_whisper import WhisperModel

TARGET = 6.76 * 1.05
U = ["골프 단톡방에서, 누군가 나갔습니다.", "그런데 아무도, 이유를 묻지 않습니다.", "다음 달 라운드 투표는 평소처럼 올라오고,",
     "그 사람 이름만, 조용히 빠져 있습니다.", "골프 모임에서 손절은, 싸우면서 오지 않습니다.", "얼굴 보면 웃고, 악수하고, \"다음에 또 쳐요\" 합니다.",
     "그리고, 다음은 없습니다.", "대신 그 사람만 빠진 새 방이 하나 생깁니다.", "골프 단톡방에서 조용히 손절당하는 사람들.",
     "그들에게는 공통점이 있습니다.", "오늘 이야기를 보다가 누군가의 얼굴이 떠오른다면, 정상입니다.",
     "그런데 아무 얼굴도 떠오르지 않는다면… 끝까지 보셔야 합니다."]

def n(s):  # 한글 음절 수
    return sum(1 for c in s if '가' <= c <= '힣')

def dur(f):
    return float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f],
                                capture_output=True, text=True).stdout)

# --- 1) 속도 맞추기 ---
o = subprocess.run(['ffmpeg', '-i', 'raw.mp3', '-af', 'silencedetect=n=-35dB:d=0.15', '-f', 'null', '-'], capture_output=True, text=True).stderr
s = [float(x) for x in re.findall(r'silence_start: ([\d.]+)', o)]
e = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', o)]
speech = dur('raw.mp3') - sum(b - a for a, b in zip(s, e))
tempo = TARGET / (n(''.join(U)) / speech)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'raw.mp3', '-af',
                f'aresample=44100,atempo={tempo:.5f},silenceremove=start_periods=1:start_threshold=-45dB,'
                'areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse',
                '-ar', '44100', '-ac', '2', 'op.wav'], check=True)

# --- 2) 문장별 시간 ---
m = WhisperModel("small", compute_type="int8")
segs, _ = m.transcribe("op.wav", language="ko", word_timestamps=True)
W = [(w.start, w.end, w.word) for sg in segs for w in sg.words]
pos = []; c = 0
for a, b, w in W:
    pos.append((c, a, b)); c += n(w)
tot = c; T = sum(n(u) for u in U)
out = []; cum = 0
for u in U:  # 문장 시작 글자 위치와 가장 가까운 단어의 시작 시간
    st = cum * tot / T
    j = min(range(len(pos)), key=lambda k: abs(pos[k][0] - st))
    out.append({"text": u, "s": round(pos[j][1], 2)}); cum += n(u)
for i in range(len(out)):
    out[i]["e"] = out[i + 1]["s"] if i + 1 < len(out) else W[-1][1] + 0.1
json.dump(out, open('op_units.json', 'w'), ensure_ascii=False, indent=0)
