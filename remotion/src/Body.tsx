// 본문: 연결 멘트 + 01~05장 (약 2분 49초)
// 장면 목록과 자막 시간은 body_tl.json(scripts/btl_body.py가 생성)에서 읽습니다.
import React from "react";
import { AbsoluteFill, Easing, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { wipe } from "@remotion/transitions/wipe";
import TL from "./body_tl.json";
import { Sub } from "./common";

const FONT = "NotoKR";
const GOLD = "#F2C14E";
const RED = "#E5484D";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const src = (f: string) => staticFile("e2/" + f);
type Scene = { type: string; args: any[]; start: number; dur: number; keys?: [number, string | null][]; marks?: any };
export const BODY_FRAMES = (TL as any).total as number;

// ---------- 이미지: 문장마다 화면 구도(왼쪽/오른쪽/확대/축소)를 바꿔 가며 천천히 움직임 ----------
const POSE: Record<string, { s: number; x: number; y: number }> = {
  L: { s: 1.24, x: 8, y: 0 }, R: { s: 1.24, x: -8, y: 0 }, IN: { s: 1.16, x: 0, y: -1 }, OUT: { s: 1.0, x: 0, y: 0 }, SWING: { s: 1.1, x: 0, y: 0 },
};
const ImgK: React.FC<{ img: string; keys: [number, string | null][]; dur: number; marks?: any }> = ({ img, keys, dur, marks }) => {
  const frame = useCurrentFrame();
  const ps = keys.map((k) => POSE[k[1] ?? "IN"]);
  let i = 0; for (let j = 0; j < keys.length; j++) if (frame >= keys[j][0]) i = j;
  const end = i + 1 < keys.length ? keys[i + 1][0] : dur;
  let p;
  if (i === 0) {
    const a = { s: ps[0].s - 0.06, x: ps[0].x * 0.6, y: ps[0].y };
    const t = interpolate(frame, [0, end], [0, 1], { ...clamp, easing: Easing.inOut(Easing.sin) });
    p = { s: a.s + (ps[0].s - a.s) * t, x: a.x + (ps[0].x - a.x) * t, y: a.y + (ps[0].y - a.y) * t };
  } else {
    const t = interpolate(frame - keys[i][0], [0, 34], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
    const d = interpolate(frame, [keys[i][0], end], [0, 0.03], clamp);
    p = { s: ps[i - 1].s + (ps[i].s - ps[i - 1].s) * t + d, x: ps[i - 1].x + (ps[i].x - ps[i - 1].x) * t, y: ps[i - 1].y + (ps[i].y - ps[i - 1].y) * t };
  }
  return (
    <AbsoluteFill style={{ backgroundColor: "black", overflow: "hidden" }}>
      <Img src={src(img)} style={{ width: "100%", height: "100%", objectFit: "cover", scale: String(p.s), translate: `${p.x}% ${p.y}%` }} />
      <AbsoluteFill style={{ background: "linear-gradient(to top, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0) 30%)" }} />
      {marks?.swing ? <SwingCount marks={marks.swing} /> : null}
    </AbsoluteFill>
  );
};
// 04장: "한 번. 두 번…" 나레이션에 맞춰 올라가는 연습 스윙 카운터
const SwingCount: React.FC<{ marks: number[] }> = ({ marks }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  let n = 0; marks.forEach((m) => { if (frame >= m) n++; });
  if (!n) return null;
  const last = marks[n - 1];
  const p = spring({ frame: frame - last, fps, config: { damping: 9, stiffness: 200 } });
  return (
    <AbsoluteFill style={{ alignItems: "flex-end", justifyContent: "flex-start", padding: "70px 90px", fontFamily: FONT }}>
      <div style={{ backgroundColor: "rgba(0,0,0,0.72)", borderRadius: 28, padding: "18px 40px", textAlign: "center", border: `3px solid ${GOLD}` }}>
        <div style={{ color: "white", fontSize: 34, fontWeight: 700 }}>연습 스윙</div>
        <div style={{ color: n === 5 ? RED : GOLD, fontSize: 150, fontWeight: 900, lineHeight: 1, scale: String(interpolate(p, [0, 1], [1.5, 1])) }}>{n}</div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- 장 커버 / 핵심 한 줄 ----------
const Word: React.FC<{ children: string; delay: number; color?: string }> = ({ children, delay, color = "white" }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const p = spring({ frame: frame - delay, fps, config: { damping: 16, stiffness: 120 } });
  return <span style={{ display: "inline-block", marginRight: "0.28em", color, opacity: interpolate(frame - delay, [0, 8], [0, 1], clamp),
    translate: `0px ${interpolate(p, [0, 1], [60, 0])}px`, filter: `blur(${interpolate(frame - delay, [0, 10], [12, 0], clamp)}px)` }}>{children}</span>;
};
const Cover: React.FC<{ ch: number; label: string; title: string; img: string; dur: number }> = ({ ch, label, title, img, dur }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const ln = spring({ frame: frame - 6, fps, config: { damping: 200 } });
  let wi = 0;
  return (
    <AbsoluteFill style={{ backgroundColor: "#0b0f0d", overflow: "hidden", fontFamily: FONT }}>
      <Img src={src(img)} style={{ width: "100%", height: "100%", objectFit: "cover", filter: "blur(16px) brightness(0.36)", scale: String(interpolate(frame, [0, dur], [1.12, 1.2], clamp)) }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 30%, rgba(0,0,0,0.65) 100%)" }} />
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
        <div style={{ fontSize: 520, fontWeight: 900, color: "rgba(242,193,78,0.15)", letterSpacing: -10,
          translate: `0px ${interpolate(frame, [0, dur], [-70, -110], clamp)}px`, opacity: interpolate(frame, [0, 14], [0, 1], clamp),
          scale: String(interpolate(frame, [0, 20], [1.25, 1], { ...clamp, easing: Easing.out(Easing.cubic) })) }}>{String(ch).padStart(2, "0")}</div>
      </AbsoluteFill>
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", flexDirection: "column", paddingBottom: 40 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 22, marginBottom: 34, opacity: interpolate(frame, [2, 14], [0, 1], clamp) }}>
          <div style={{ height: 3, width: interpolate(ln, [0, 1], [0, 90]), backgroundColor: GOLD }} />
          <div style={{ color: GOLD, fontSize: 52, fontWeight: 700, letterSpacing: 6 }}>{label}</div>
          <div style={{ height: 3, width: interpolate(ln, [0, 1], [0, 90]), backgroundColor: GOLD }} />
        </div>
        {title.split("\n").map((l, li) => (
          <div key={li} style={{ color: "white", fontSize: 100, fontWeight: 900, lineHeight: 1.28, textShadow: "0 6px 30px rgba(0,0,0,0.6)" }}>
            {l.split(" ").map((w, i) => <Word key={i} delay={10 + 5 * wi++}>{w}</Word>)}
          </div>
        ))}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
const Moral: React.FC<{ img: string; text: string; dur: number }> = ({ img, text, dur }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const ln = spring({ frame: frame - 4, fps, config: { damping: 200 } });
  let k = 0;
  return (
    <AbsoluteFill style={{ backgroundColor: "black", fontFamily: FONT }}>
      <Img src={src(img)} style={{ position: "absolute", width: "100%", height: "100%", objectFit: "cover", filter: "blur(10px) brightness(0.3) saturate(0.8)",
        scale: String(interpolate(frame, [0, dur], [1.1, 1.18], clamp)) }} />
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", flexDirection: "column", paddingBottom: 150 }}>
        <div style={{ height: 3, width: interpolate(ln, [0, 1], [0, 200]), backgroundColor: GOLD, marginBottom: 40 }} />
        {text.split("|").map((l, li) => (
          <div key={li} style={{ fontSize: 112, fontWeight: 900, lineHeight: 1.25, textShadow: "0 8px 30px rgba(0,0,0,0.6)" }}>
            {l.split(" ").map((w, i) => <Word key={i} delay={8 + 6 * k++} color={li === 1 ? GOLD : "white"}>{w}</Word>)}
          </div>
        ))}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------- 02·03장 스코어카드 ----------
const Card: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const p = spring({ frame, fps, config: { damping: 200 } });
  return (
    <AbsoluteFill style={{ backgroundColor: "#0e1512", fontFamily: FONT, justifyContent: "center", alignItems: "center", paddingBottom: 140 }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, #1f3a2a 0%, #0b120e 70%)" }} />
      <div style={{ position: "relative", backgroundColor: "#f7f4ea", borderRadius: 28, padding: "44px 60px", boxShadow: "0 30px 80px rgba(0,0,0,0.6)",
        translate: `0px ${interpolate(p, [0, 1], [80, 0])}px`, opacity: interpolate(frame, [0, 8], [0, 1], clamp), minWidth: 1300 }}>{children}</div>
    </AbsoluteFill>
  );
};
const Row: React.FC<{ cells: React.ReactNode[]; head?: boolean }> = ({ cells, head }) => (
  <div style={{ display: "flex", borderBottom: "2px solid #d9d2bd" }}>
    {cells.map((c, i) => <div key={i} style={{ flex: i === 0 ? 2 : 1, padding: "18px 10px", textAlign: "center", fontSize: head ? 42 : 60,
      fontWeight: head ? 700 : 800, color: head ? "#6b6551" : "#1d232a" }}>{c}</div>)}
  </div>
);
// "하나, 둘… 일곱" → 실제 타수 7, "보기요" → 적은 타수 5
const ScoreCount: React.FC<{ marks: any }> = ({ marks }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const [m1, m2, m7] = marks.count; const mb = marks.bogey;
  let n = 0;
  if (frame >= m1) n = 1; if (frame >= m2) n = 2;
  if (frame >= m2) n = Math.min(7, 2 + Math.floor(interpolate(frame, [m2 + 4, m7], [0, 5], clamp)));
  const pw = spring({ frame: frame - mb, fps, config: { damping: 12 } });
  return (
    <Card>
      <div style={{ fontSize: 30, color: "#8a8268", fontWeight: 700, marginBottom: 10 }}>SCORE CARD</div>
      <Row head cells={["HOLE", "PAR", "실제 타수", "적은 타수"]} />
      <Row cells={["7번 홀", "4",
        <span style={{ color: n >= 7 ? RED : "#1d232a", fontSize: 84 }}>{n || ""}</span>,
        <span style={{ display: "inline-block", fontSize: 84, color: "#1d4fd8", opacity: interpolate(frame - mb, [0, 6], [0, 1], clamp),
          scale: String(interpolate(pw, [0, 1], [2, 1])), fontStyle: "italic" }}>5</span>]} />
      <div style={{ marginTop: 22, textAlign: "right", fontSize: 40, fontWeight: 800, color: RED, opacity: interpolate(frame - mb, [14, 24], [0, 1], clamp) }}>
        7타 → "보기"로 기록
      </div>
    </Card>
  );
};
const ScoreDouble: React.FC = () => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const p = spring({ frame: frame - 18, fps, config: { damping: 10, stiffness: 160 } });
  return (
    <Card>
      <div style={{ fontSize: 30, color: "#8a8268", fontWeight: 700, marginBottom: 10 }}>SCORE CARD</div>
      <Row head cells={["이름", "PAR", "스코어"]} />
      <Row cells={["레슨해 준 사람", "4", <span style={{ color: RED, fontSize: 64 }}>6</span>]} />
      <div style={{ position: "absolute", right: 40, top: -40, rotate: "-12deg", border: `8px solid ${RED}`, color: RED, borderRadius: 18,
        padding: "8px 26px", fontSize: 64, fontWeight: 900, backgroundColor: "rgba(255,255,255,0.85)",
        opacity: interpolate(frame - 18, [0, 4], [0, 1], clamp), scale: String(interpolate(p, [0, 1], [2.2, 1])) }}>더블보기</div>
    </Card>
  );
};

// ---------- 04장 시계 ----------
const ClockTee: React.FC<{ dur: number }> = ({ dur }) => {
  const frame = useCurrentFrame();
  const sec = Math.floor(interpolate(frame, [0, dur], [0, 4], clamp));
  const pulse = 0.5 + 0.5 * Math.sin(frame / 4);
  return (
    <AbsoluteFill style={{ backgroundColor: "#0b0d0e", fontFamily: FONT, justifyContent: "center", alignItems: "center", flexDirection: "column", paddingBottom: 140 }}>
      <div style={{ fontSize: 46, color: "#9aa4ab", fontWeight: 700, letterSpacing: 4, marginBottom: 10 }}>TEE OFF 09:00</div>
      <div style={{ fontSize: 260, fontWeight: 900, color: RED, fontVariantNumeric: "tabular-nums", textShadow: `0 0 ${40 * pulse}px rgba(229,72,77,0.7)` }}>
        08:59:{String(sec).padStart(2, "0")}
      </div>
      <div style={{ fontSize: 50, color: "white", fontWeight: 800, marginTop: 10, opacity: interpolate(frame, [10, 20], [0, 1], clamp) }}>이제야 도착</div>
    </AbsoluteFill>
  );
};
const ClockSearch: React.FC<{ dur: number }> = ({ dur }) => {
  const frame = useCurrentFrame();
  const t = Math.floor(interpolate(frame, [6, dur - 20], [0, 300], clamp));
  const mm = Math.floor(t / 60), ss = t % 60;
  const ang = interpolate(frame, [6, dur - 20], [0, 360 * 5], clamp);
  return (
    <AbsoluteFill style={{ backgroundColor: "#0b0d0e", fontFamily: FONT, justifyContent: "center", alignItems: "center", paddingBottom: 140 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 90 }}>
        <div style={{ position: "relative", width: 380, height: 380, borderRadius: "50%", border: "14px solid #e9ecef", backgroundColor: "#151a1d" }}>
          <div style={{ position: "absolute", left: "50%", top: "50%", width: 8, height: 160, backgroundColor: RED, transformOrigin: "50% 0%",
            translate: "-4px 0px", rotate: `${ang + 180}deg`, borderRadius: 4 }} />
          <div style={{ position: "absolute", left: "50%", top: "50%", width: 30, height: 30, borderRadius: "50%", backgroundColor: "white", translate: "-15px -15px" }} />
        </div>
        <div>
          <div style={{ fontSize: 50, color: "#9aa4ab", fontWeight: 700 }}>공 찾는 중…</div>
          <div style={{ fontSize: 200, color: "white", fontWeight: 900, fontVariantNumeric: "tabular-nums" }}>{mm}:{String(ss).padStart(2, "0")}</div>
          <div style={{ display: "inline-block", backgroundColor: RED, color: "white", fontSize: 40, fontWeight: 800, borderRadius: 14, padding: "8px 22px",
            opacity: interpolate(frame, [dur * 0.45, dur * 0.45 + 8], [0, 1], clamp) }}>뒤 팀 대기 중</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- 05장 퍼팅 그린 (위에서 본 그림) ----------
const Green: React.FC<{ keys: [number, string | null][]; dur: number }> = ({ keys, dur }) => {
  const frame = useCurrentFrame();
  const k2 = keys.length > 1 ? keys[1][0] : dur / 2;
  const Hx = 960, Hy = 360;
  const far = { x: 520, y: 620 }, near = { x: 1180, y: 470 };
  const lineP = interpolate(frame, [10, 40], [0, 1], clamp);
  const go = interpolate(frame, [60, 95], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const nb = { x: near.x + (Hx - near.x) * go, y: near.y + (Hy - near.y) * go };
  const steps = 8;
  const prints = Array.from({ length: steps }, (_, i) => {
    const t = i / (steps - 1);
    return { x: 1250 - 560 * t, y: 260 + 520 * t, at: k2 + 12 + i * 9, l: i % 2 };
  });
  const hit = interpolate(frame, [k2 + 40, k2 + 50], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ backgroundColor: "#0c140f", fontFamily: FONT }}>
      <svg width={1920} height={1080}>
        <ellipse cx={960} cy={470} rx={760} ry={380} fill="#3f8f4e" />
        <ellipse cx={960} cy={470} rx={720} ry={350} fill="#4fa35d" />
        <line x1={far.x} y1={far.y} x2={far.x + (Hx - far.x) * lineP} y2={far.y + (Hy - far.y) * lineP}
          stroke={hit > 0 ? `rgba(229,72,77,${0.5 + 0.5 * hit})` : "rgba(255,255,255,0.85)"} strokeWidth={8} strokeDasharray="22 16" />
        <circle cx={Hx} cy={Hy} r={22} fill="#111" />
        <line x1={Hx} y1={Hy} x2={Hx} y2={Hy - 170} stroke="#eee" strokeWidth={6} />
        <polygon points={`${Hx},${Hy - 170} ${Hx + 90},${Hy - 145} ${Hx},${Hy - 120}`} fill={RED} />
        <circle cx={far.x} cy={far.y} r={20} fill="white" stroke="#999" strokeWidth={3} />
        <circle cx={nb.x} cy={nb.y} r={20} fill="#ffe9a8" stroke="#b08900" strokeWidth={3} opacity={go >= 1 ? 0 : 1} />
        {prints.map((p, i) => (
          <ellipse key={i} cx={p.x + (p.l ? 26 : -26)} cy={p.y} rx={18} ry={32} fill="#24402b" opacity={interpolate(frame, [p.at, p.at + 6], [0, 0.9], clamp)}
            transform={`rotate(-48 ${p.x + (p.l ? 26 : -26)} ${p.y})`} />
        ))}
      </svg>
      <div style={{ position: "absolute", left: far.x - 140, top: far.y + 40, width: 280, textAlign: "center", color: "white", fontSize: 40, fontWeight: 800,
        opacity: interpolate(frame, [14, 24], [0, 1], clamp) }}>① 먼 공이 먼저</div>
      <div style={{ position: "absolute", left: near.x - 60, top: near.y + 36, width: 320, color: GOLD, fontSize: 40, fontWeight: 800,
        opacity: interpolate(frame, [30, 40, k2 - 10, k2], [0, 1, 1, 0], clamp) }}>그 사람 공</div>
      <div style={{ position: "absolute", left: 1300, top: 150, color: RED, fontSize: 64, fontWeight: 900, rotate: "-6deg",
        opacity: interpolate(frame, [96, 104, k2 - 10, k2], [0, 1, 1, 0], clamp) }}>순서 무시</div>
      <div style={{ position: "absolute", left: 1150, top: 640, color: RED, fontSize: 60, fontWeight: 900, opacity: hit }}>퍼팅 라인 위로</div>
    </AbsoluteFill>
  );
};

// ---------- 메인 ----------
const node = (s: Scene, dur: number) => {
  const a = s.args;
  switch (s.type) {
    case "img": return <ImgK img={a[0]} keys={s.keys ?? [[0, a[1]]]} dur={dur} marks={s.marks} />;
    case "cover": return <Cover ch={a[0]} label={a[1]} title={a[2]} img={a[3]} dur={dur} />;
    case "moral": return <Moral img={a[0]} text={a[1]} dur={dur} />;
    case "text": return <Moral img={a[1]} text={a[0]} dur={dur} />;
    case "score": return a[0] === "count" ? <ScoreCount marks={s.marks} /> : <ScoreDouble />;
    case "clock": return a[0] === "tee" ? <ClockTee dur={dur} /> : <ClockSearch dur={dur} />;
    case "green": return <Green keys={s.keys ?? [[0, null]]} dur={dur} />;
    default: return <AbsoluteFill style={{ backgroundColor: "black" }} />;
  }
};
const pick = (prev: Scene, next: Scene) => {
  if (next.type === "cover") return { p: wipe({ direction: "from-left" }) as any, d: 18 };
  if (prev.type === "cover") return { p: fade() as any, d: 16 };
  return { p: fade() as any, d: 14 };
};
export const Body: React.FC = () => {
  const scenes = (TL as any).scenes as Scene[];
  const subs = (TL as any).subs as { start: number; end: number; text: string }[];
  const items: React.ReactNode[] = [];
  scenes.forEach((s, i) => {
    const nx = scenes[i + 1]; const tr = nx ? pick(s, nx) : null;
    const dur = s.dur + (tr ? tr.d : 0); // 전환 길이만큼 늘려 나레이션과 싱크 유지
    items.push(<TransitionSeries.Sequence key={"s" + i} durationInFrames={dur}>{node(s, dur)}</TransitionSeries.Sequence>);
    if (tr) items.push(<TransitionSeries.Transition key={"t" + i} presentation={tr.p} timing={linearTiming({ durationInFrames: tr.d, easing: Easing.inOut(Easing.cubic) })} />);
  });
  return (
    <AbsoluteFill style={{ backgroundColor: "black" }}>
      <TransitionSeries>{items}</TransitionSeries>
      {subs.map((s, i) => (
        <Sequence key={"sub" + i} from={s.start} durationInFrames={Math.max(1, s.end - s.start)} layout="absolute-fill"><Sub text={s.text} dur={s.end - s.start} /></Sequence>
      ))}
      <Audio src={src("body.wav")} />
      <FadeIn />
    </AbsoluteFill>
  );
};
// PPL에서 넘어올 때 검은 화면에서 부드럽게 밝아지도록
const FadeIn: React.FC = () => {
  const frame = useCurrentFrame();
  return <AbsoluteFill style={{ backgroundColor: "black", opacity: interpolate(frame, [0, 16], [1, 0], clamp), pointerEvents: "none" }} />;
};
