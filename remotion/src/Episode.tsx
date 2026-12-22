// 에피소드 공통 편집 컴포넌트 ("요즘 골프 줄였다는 사람" 편에서 만든 장면을 부품으로 정리)
// 화면 문구는 코드에 적지 않고 ep_content.json에서 읽습니다. 장면 순서와 시간은 a_tl.json(오프닝), body_tl.json(본문·마무리)에서 읽습니다.
// 세 파일은 scripts/ep_build.py가 만듭니다. 예시 대본: scripts/ep_example_script_data.py
//
// 장면 종류 (대본 데이터의 두 번째 값):
//   ["img", 파일, "L"|"R"|"IN"|"OUT"]       이미지. 같은 파일이 이어지면 한 장면으로 합쳐지고 문장마다 구도만 바뀜
//   ["cover", 번호, 라벨, "윗줄\n아랫줄", 배경]  장 커버 (자막 없음)
//   ["moral", 배경, "윗줄|아랫줄"]           핵심 한 줄 (자막 없음, 아랫줄 금색)
//   ["text", "윗줄|아랫줄", 배경]            연결·정리 카드 (자막 있음)
//   ["chat", 이름]                          메신저. ep_content.chats[이름]
//   ["receipt"] ["extras"] ["compare", 이름?]  영수증 합계 / 늘어나는 줄 / A = B? 비교 (이름을 주면 ep_content.compares[이름])
//   ["recap"] ["check"] ["share"] ["end"]   정리 타일 / 셀프 체크 / 단톡방 공유 CTA / 엔딩 카드
// 같은 장면이 여러 문장에 걸치면 문장 시작 시점이 keys로 들어오고, 그래픽은 그 시점에 맞춰 단계별로 나타납니다.
import React from "react";
import { AbsoluteFill, Easing, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { wipe } from "@remotion/transitions/wipe";
import A from "./a_tl.json";
import B from "./body_tl.json";
import CONTENT from "./ep_content.json";
import { FONT, GOLD, RED, clamp, Sub, Phone, Pop, Avatar } from "./common";

const C = CONTENT as any;
const src = (f: string) => staticFile(`${C.dir}/${f}`);
type Keys = [number, string | null][];
type Scene = { type: string; args: any[]; start: number; dur: number; keys?: Keys };
export const A_FRAMES = (A as any).total as number;
export const B_FRAMES = (B as any).total as number;

// "k1", "k2+36", 40 같은 표기를 프레임으로 바꿈 (k1 = 두 번째 문장 시작)
const at = (v: any, keys: Keys, dur: number): number => {
  if (typeof v === "number") return v;
  if (typeof v !== "string") return 0;
  const m = v.match(/^k(\d)([+-]\d+)?$/);
  if (!m) return 0;
  const i = Number(m[1]); const base = keys[i]?.[0] ?? Math.floor((dur * i) / (keys.length + 1));
  return base + (m[2] ? Number(m[2]) : 0);
};
const BlurBg: React.FC<{ img: string; dim?: number }> = ({ img, dim = 0.45 }) => {
  const frame = useCurrentFrame();
  return <Img src={src(img)} style={{ position: "absolute", width: "100%", height: "100%", objectFit: "cover",
    filter: `blur(14px) brightness(${dim})`, scale: String(interpolate(frame, [0, 300], [1.1, 1.18], clamp)) }} />;
};

// ---------- 이미지 ----------
const POSE: Record<string, { s: number; x: number; y: number }> = {
  L: { s: 1.24, x: 8, y: 0 }, R: { s: 1.24, x: -8, y: 0 }, IN: { s: 1.16, x: 0, y: -1 }, OUT: { s: 1.0, x: 0, y: 0 },
};
const ImgK: React.FC<{ img: string; keys: Keys; dur: number }> = ({ img, keys, dur }) => {
  const frame = useCurrentFrame();
  const ps = keys.map((k) => POSE[k[1] ?? "IN"] ?? POSE.IN);
  let i = 0; for (let j = 0; j < keys.length; j++) if (frame >= keys[j][0]) i = j;
  const end = i + 1 < keys.length ? keys[i + 1][0] : dur;
  let p;
  if (i === 0) {
    const a = { s: ps[0].s - 0.06, x: ps[0].x * 0.6, y: ps[0].y };
    const t = interpolate(frame, [0, end], [0, 1], { ...clamp, easing: Easing.inOut(Easing.sin) });
    p = { s: a.s + (ps[0].s - a.s) * t + 0.06, x: a.x + (ps[0].x - a.x) * t, y: a.y + (ps[0].y - a.y) * t };
  } else {
    const t = interpolate(frame - keys[i][0], [0, 34], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
    const d = interpolate(frame, [keys[i][0], end], [0, 0.03], clamp);
    p = { s: ps[i - 1].s + (ps[i].s - ps[i - 1].s) * t + d + 0.06, x: ps[i - 1].x + (ps[i].x - ps[i - 1].x) * t, y: ps[i - 1].y + (ps[i].y - ps[i - 1].y) * t };
  }
  return (
    <AbsoluteFill style={{ backgroundColor: "black", overflow: "hidden" }}>
      <Img src={src(img)} style={{ width: "100%", height: "100%", objectFit: "cover", scale: String(p.s), translate: `${p.x}% ${p.y}%` }} />
      <AbsoluteFill style={{ background: "linear-gradient(to top, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0) 30%)" }} />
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

// ---------- 메신저 ----------
// ep_content.chats[이름] = { bg, msgs: [...] }. msgs 항목:
//   { from: "박", name: "박총무", text, at }             상대 말풍선
//   { from: "me", text, at, dim? }                       내 말풍선 (\n으로 줄바꿈)
//   { typing: true, from: "k1", to: "k2" }               내가 입력 중인 점 세 개
//   { card: "notice", from, name, tag, title, lines, total, at, totalAt }   공지 카드(정산 글 등)
//   { card: "poll", tag, title, rows: [[아바타, 이름, 상태, 완료여부]], at }  투표 카드
//   { date: "지난달" }  날짜 구분선      { badge: "이후 새 메시지 없음", at }  가운데 알림
const lines = (t: string) => t.split("\n").map((l, i) => <React.Fragment key={i}>{i ? <br /> : null}{l}</React.Fragment>);
const Chat: React.FC<{ name: string; keys: Keys; dur: number }> = ({ name, keys, dur }) => {
  const frame = useCurrentFrame();
  const chat = C.chats?.[name] ?? { msgs: [] };
  const T = (v: any) => at(v, keys, dur);
  return (
    <AbsoluteFill style={{ backgroundColor: "black" }}>
      <BlurBg img={chat.bg ?? C.bg} dim={0.4} />
      <Phone title={chat.room ?? C.room}>
        {(chat.msgs as any[]).map((m, i) => {
          if (m.typing) {
            const f0 = T(m.from), f1 = T(m.to);
            if (frame < f0 || frame >= f1) return null;
            return (
              <div key={i} style={{ alignSelf: "flex-end", marginBottom: 16, backgroundColor: "#FFE36E", borderRadius: 18, padding: "14px 20px", display: "flex", gap: 8,
                opacity: interpolate(frame - f0, [0, 6], [0, 1], clamp) }}>
                {[0, 1, 2].map((d) => <div key={d} style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: "#1d232a", opacity: 0.35 + 0.65 * Math.abs(Math.sin((frame - d * 5) / 7)) }} />)}
              </div>
            );
          }
          if (m.date) return <div key={i} style={{ alignSelf: "center", backgroundColor: "rgba(0,0,0,0.18)", color: "white", fontSize: 19, borderRadius: 20, padding: "5px 16px", marginBottom: 16, fontWeight: 700 }}>{m.date}</div>;
          if (m.badge) return (
            <Pop key={i} at={T(m.at)} style={{ alignSelf: "center", marginTop: 26, marginBottom: 40, backgroundColor: "#1d232a", color: "white", fontSize: 25, fontWeight: 800, borderRadius: 30, padding: "12px 26px" }}>{m.badge}</Pop>
          );
          if (m.card === "poll") return (
            <Pop key={i} at={T(m.at)} style={{ backgroundColor: "white", borderRadius: 20, padding: "18px 22px", marginBottom: 12 }}>
              <div style={{ fontSize: 19, color: "#b8860b", fontWeight: 800, marginBottom: 4 }}>{m.tag}</div>
              <div style={{ fontSize: 29, fontWeight: 800, color: "#1d232a", marginBottom: 10 }}>{m.title}</div>
              {(m.rows as any[]).map(([a, n, state, ok], r) => (
                <div key={r} style={{ display: "flex", alignItems: "center", gap: 12, padding: "7px 0", borderTop: r ? "1px solid #eef1f4" : "none",
                  opacity: interpolate(frame - (T(m.at) + 10 + r * 7), [0, 6], [0, 1], clamp) }}>
                  <Avatar n={a} size={36} />
                  <div style={{ fontSize: 26, color: "#1d232a", flex: 1, fontWeight: 600 }}>{n}</div>
                  <div style={{ fontSize: 24, fontWeight: 800, color: ok ? "#2e7d32" : RED }}>{state}</div>
                </div>
              ))}
            </Pop>
          );
          if (m.card === "notice") return (
            <Pop key={i} at={T(m.at)} style={{ display: "flex", gap: 10, alignItems: "flex-start", marginBottom: 16 }}>
              <Avatar n={m.from} size={46} />
              <div>
                <div style={{ fontSize: 18, color: "#4a5560", marginBottom: 4, fontWeight: 700 }}>{m.name}</div>
                <div style={{ backgroundColor: "white", borderRadius: 18, borderTopLeftRadius: 4, padding: "16px 20px", width: 340 }}>
                  <div style={{ fontSize: 19, color: "#b8860b", fontWeight: 800, marginBottom: 6 }}>{m.tag}</div>
                  <div style={{ fontSize: 29, fontWeight: 800, color: "#1d232a", marginBottom: 10 }}>{m.title}</div>
                  {m.lines ? <div style={{ fontSize: 25, color: "#5d6b77", lineHeight: 1.5 }}>{lines(m.lines)}</div> : null}
                  {m.total ? <div style={{ marginTop: 12, paddingTop: 12, borderTop: "2px solid #eef1f4", fontSize: 30, fontWeight: 900, color: RED,
                    opacity: interpolate(frame - T(m.totalAt ?? m.at), [0, 8], [0.25, 1], clamp) }}>{m.total}</div> : null}
                </div>
              </div>
            </Pop>
          );
          if (m.from === "me") return (
            <Pop key={i} at={T(m.at)} style={{ alignSelf: "flex-end", marginBottom: 16 }}>
              <div style={{ backgroundColor: "#FFE36E", borderRadius: 18, borderTopRightRadius: 4, padding: "12px 18px", fontSize: 29, color: "#1d232a", lineHeight: 1.35, maxWidth: 360, fontWeight: 700, opacity: m.dim ?? 1 }}>{lines(m.text)}</div>
            </Pop>
          );
          return (
            <div key={i} style={{ opacity: m.dim ?? 1 }}>
              <Pop at={T(m.at)} style={{ display: "flex", gap: 10, alignItems: "flex-start", marginBottom: 16 }}>
                <Avatar n={m.from} size={46} />
                <div>
                  <div style={{ fontSize: 18, color: "#4a5560", marginBottom: 4, fontWeight: 700 }}>{m.name}</div>
                  <div style={{ backgroundColor: "white", borderRadius: 18, borderTopLeftRadius: 4, padding: "12px 18px", fontSize: 29, color: "#1d232a", lineHeight: 1.35, maxWidth: 350, fontWeight: 600 }}>{lines(m.text)}</div>
                </div>
              </Pop>
            </div>
          );
        })}
      </Phone>
    </AbsoluteFill>
  );
};

// ---------- 그래픽 카드 ----------
const Stage: React.FC<{ children: React.ReactNode; tint?: string }> = ({ children, tint = "#1f3a2a" }) => (
  <AbsoluteFill style={{ backgroundColor: "#0e1512", fontFamily: FONT, justifyContent: "center", alignItems: "center", paddingBottom: 150 }}>
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at center, ${tint} 0%, #0b120e 70%)` }} />
    <div style={{ position: "relative" }}>{children}</div>
  </AbsoluteFill>
);
// 영수증: 두 번째 문장 동안 항목이 쌓이고, 세 번째 문장에서 합계가 찍힘. ep_content.receipt = { title, items, totalLabel, total }
const Receipt: React.FC<{ keys: Keys; dur: number }> = ({ keys, dur }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const R = C.receipt; const items = R.items as any[];
  const k1 = keys[1]?.[0] ?? 10, k2 = keys[2]?.[0] ?? dur - 30;
  const step = Math.max(8, Math.floor((k2 - k1 - 10) / items.length));
  const up = spring({ frame, fps, config: { damping: 200 } });
  const tot = spring({ frame: frame - k2 - (R.sum ? 14 : 0), fps, config: { damping: 10, stiffness: 170 } });
  return (
    <Stage>
      <div style={{ width: 860, backgroundColor: "#f7f4ea", borderRadius: 26, padding: "40px 56px 44px", boxShadow: "0 30px 80px rgba(0,0,0,0.6)",
        translate: `0px ${interpolate(up, [0, 1], [80, 0])}px`, opacity: interpolate(frame, [0, 8], [0, 1], clamp) }}>
        <div style={{ fontSize: 34, color: "#8a8268", fontWeight: 800, marginBottom: 14, letterSpacing: 2 }}>{R.title}</div>
        {items.map((it: any, i) => {
          const d = k1 + i * step; const [lab, amt] = Array.isArray(it) ? it : [it, null];
          return (
            <div key={i} style={{ display: "flex", alignItems: "center", borderBottom: "2px dashed #d9d2bd", padding: "16px 4px",
              opacity: interpolate(frame - d, [0, 6], [0, 1], clamp), translate: `${interpolate(frame - d, [0, 8], [-30, 0], clamp)}px 0px` }}>
              <div style={{ fontSize: 52, fontWeight: 800, color: "#1d232a", flex: 1 }}>{lab}</div>
              <div style={{ fontSize: 50, fontWeight: 900, color: amt ? "#1d232a" : "#b08900", fontVariantNumeric: "tabular-nums" }}>{amt ?? "+"}</div>
            </div>
          );
        })}
        {R.sum ? <div style={{ display: "flex", alignItems: "baseline", marginTop: 18, opacity: interpolate(frame - k2, [0, 5], [0, 1], clamp) }}>
          <div style={{ fontSize: 44, fontWeight: 800, color: "#5d6b77", flex: 1 }}>{R.sum[0]}</div>
          <div style={{ fontSize: 56, fontWeight: 900, color: "#1d232a", fontVariantNumeric: "tabular-nums" }}>{R.sum[1]}</div>
        </div> : null}
        <div style={{ display: "flex", alignItems: "baseline", marginTop: 26, opacity: interpolate(frame - k2 - (R.sum ? 14 : 0), [0, 5], [0, 1], clamp) }}>
          <div style={{ fontSize: 50, fontWeight: 900, color: "#1d232a", flex: 1 }}>{R.totalLabel ?? "합계"}</div>
          <div style={{ fontSize: 104, fontWeight: 900, color: RED, fontVariantNumeric: "tabular-nums", scale: String(interpolate(tot, [0, 1], [1.5, 1])), transformOrigin: "100% 60%" }}>{R.total}</div>
        </div>
      </div>
    </Stage>
  );
};
// 늘어나는 줄: 처음 본 항목 하나 아래로, 두 번째 문장에서 추가 항목이 붙음. ep_content.extras = { baseLabel, base, addLabel, adds }
const Extras: React.FC<{ keys: Keys; dur: number }> = ({ keys, dur }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const X = C.extras; const k1 = keys[1]?.[0] ?? Math.floor(dur / 2);
  return (
    <Stage tint="#2a2416">
      <div style={{ width: 980 }}>
        <div style={{ fontSize: 38, color: "#b9c2bb", fontWeight: 700, marginBottom: 14, opacity: interpolate(frame, [4, 12], [0, 1], clamp) }}>{X.baseLabel}</div>
        <div style={{ backgroundColor: "#f7f4ea", borderRadius: 22, padding: "22px 40px", fontSize: 70, fontWeight: 900, color: "#1d232a", display: "flex",
          opacity: interpolate(frame, [6, 14], [0, 1], clamp) }}>
          <span style={{ flex: 1 }}>{X.base}</span><span style={{ color: "#2e7d32" }}>✓</span>
        </div>
        <div style={{ fontSize: 38, color: GOLD, fontWeight: 700, margin: "34px 0 14px", opacity: interpolate(frame - k1, [0, 8], [0, 1], clamp) }}>{X.addLabel}</div>
        {(X.adds as string[]).map((a, i) => {
          const d = k1 + 8 + i * 16; const s = spring({ frame: frame - d, fps, config: { damping: 13, stiffness: 170 } });
          return (
            <div key={i} style={{ backgroundColor: "rgba(229,72,77,0.16)", border: `3px solid ${RED}`, borderRadius: 22, padding: "16px 40px", marginBottom: 14,
              fontSize: 62, fontWeight: 900, color: "white", display: "flex", opacity: interpolate(frame - d, [0, 5], [0, 1], clamp),
              translate: `${interpolate(s, [0, 1], [90, 0])}px 0px` }}>
              <span style={{ color: RED, marginRight: 26 }}>+</span><span style={{ flex: 1 }}>{a}</span>
            </div>
          );
        })}
      </div>
    </Stage>
  );
};
// 비교: 머리말 아래로 문장마다 "= 무엇 ?"이 하나씩. ep_content.compare = { head, rows: [[라벨, 물음표 문구], ...] }
const Compare: React.FC<{ keys: Keys; dur: number; name?: string }> = ({ keys, dur, name }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const P = (name && C.compares?.[name]) || C.compare; const rows = P.rows as [string, string][];
  return (
    <Stage tint="#1c2433">
      <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", width: 1200 }}>
        <div style={{ backgroundColor: GOLD, color: "#1a1a1a", fontSize: 84, fontWeight: 900, borderRadius: 24, padding: "14px 48px", opacity: interpolate(frame, [4, 12], [0, 1], clamp) }}>{P.head}</div>
        {rows.map(([label, q], i) => {
          const t = keys[i + 1]?.[0] ?? Math.floor((dur * (i + 1)) / (rows.length + 1));
          const s = spring({ frame: frame - t, fps, config: { damping: 12, stiffness: 160 } });
          return (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 34, marginTop: 30, opacity: interpolate(frame - t, [0, 6], [0, 1], clamp), translate: `0px ${interpolate(s, [0, 1], [40, 0])}px` }}>
              {P.sym === "" ? null : <div style={{ fontSize: 90, fontWeight: 900, color: "#8f9a93" }}>{P.sym ?? "="}</div>}
              <div style={{ fontSize: 78, fontWeight: 900, color: "white" }}>{label}</div>
              <div style={{ fontSize: 96, fontWeight: 900, color: GOLD, scale: String(1 + 0.06 * Math.sin((frame - t) / 6)) }}>{q}</div>
            </div>
          );
        })}
      </div>
    </Stage>
  );
};
// 정리 타일 (최대 6개). ep_content.recap = [[라벨, 이미지], ...]. 두 번째 문장부터 마지막 문장까지 고르게 나타남
const Recap: React.FC<{ keys: Keys; dur: number }> = ({ keys, dur }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const tiles = C.recap as [string, string][]; const n = tiles.length;
  const t0 = keys[1]?.[0] ?? 30, t1 = (keys.length > 2 ? keys[keys.length - 1][0] : dur - 90) + 6;
  const top = n <= 3 ? n : Math.ceil(n / 2), bot = n - top, G = 36;
  const W = Math.min(520, Math.floor((1800 - (top - 1) * G) / top)), H = Math.round(W * 0.5625);
  const pos = (i: number) => i < top ? { x: (1920 - (top * W + (top - 1) * G)) / 2 + i * (W + G), y: 70 }
    : { x: (1920 - (bot * W + (bot - 1) * G)) / 2 + (i - top) * (W + G), y: 70 + H + 40 };
  return (
    <AbsoluteFill style={{ backgroundColor: "#101512", fontFamily: FONT }}>
      {tiles.map(([l, img], i) => {
        const d = Math.round(t0 + ((t1 - t0) * i) / Math.max(1, n - 1)); const s = spring({ frame: frame - d, fps, config: { damping: 14, stiffness: 140 } }); const p = pos(i);
        return (
          <div key={i} style={{ position: "absolute", left: p.x, top: p.y, width: W, height: H, borderRadius: 18, overflow: "hidden", boxShadow: "0 12px 40px rgba(0,0,0,0.5)",
            opacity: interpolate(frame - d, [0, 8], [0, 1], clamp), scale: String(interpolate(s, [0, 1], [0.8, 1])), backgroundColor: "#2a1c1c" }}>
            <Img src={src(img)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 66, backgroundColor: "rgba(0,0,0,0.78)", display: "flex",
              alignItems: "center", justifyContent: "center", color: GOLD, fontSize: W < 480 ? 34 : 38, fontWeight: 800 }}>{String(i + 1).padStart(2, "0")}  {l}</div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
// 셀프 체크. ep_content.check = { title, bg, items }. 항목은 두 번째 문장부터 문장마다 하나씩
const Check: React.FC<{ keys: Keys; dur: number }> = ({ keys, dur }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const K = C.check; const items = K.items as string[];
  return (
    <AbsoluteFill style={{ backgroundColor: "black", fontFamily: FONT }}>
      <BlurBg img={K.bg ?? C.bg} dim={0.3} />
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", flexDirection: "column", paddingBottom: 190 }}>
        <div style={{ fontSize: 110, fontWeight: 900, color: GOLD, marginBottom: 46, opacity: interpolate(frame, [4, 14], [0, 1], clamp) }}>{K.title}</div>
        {items.map((c, i) => {
          const t = keys[i + 1]?.[0] ?? Math.floor((dur * (i + 1)) / (items.length + 1));
          const s = spring({ frame: frame - t, fps, config: { damping: 12 } });
          return (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 28, marginBottom: 26, opacity: interpolate(frame - t, [0, 6], [0, 1], clamp),
              translate: `${interpolate(s, [0, 1], [60, 0])}px 0px`, width: 1180 }}>
              <div style={{ width: 70, height: 70, borderRadius: 14, border: "5px solid white", display: "flex", alignItems: "center", justifyContent: "center",
                color: GOLD, fontSize: 54, fontWeight: 900, flexShrink: 0 }}>{frame > t + 40 ? "✓" : ""}</div>
              <div style={{ color: "white", fontSize: 58, fontWeight: 800 }}>{c}</div>
            </div>
          );
        })}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
// 단톡방 공유 CTA. ep_content.share = { bg, thumb, title, comments: [[아바타, 문구]], cta, line1: [흰색, 금색], line2 }
const Share: React.FC<{ keys: Keys }> = ({ keys }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const S = C.share; const k1 = keys[1]?.[0] ?? 90, k2 = keys[2]?.[0] ?? 200;
  const cta = spring({ frame: frame - 14, fps, config: { damping: 11 } });
  const pulse = 1 + 0.04 * Math.sin((frame - 14) / 5);
  const cm = S.comments as [string, string][];
  return (
    <AbsoluteFill style={{ backgroundColor: "black" }}>
      <BlurBg img={S.bg ?? C.bg} dim={0.4} />
      <AbsoluteFill style={{ left: -380 }}>
        <Phone title={C.room}>
          <Pop at={k1} style={{ alignSelf: "flex-end", display: "flex", alignItems: "flex-end", gap: 8, marginBottom: 20 }}>
            <div style={{ fontSize: 20, color: "#c9a400", fontWeight: 800 }}>{frame < k2 + 20 ? 3 : frame < k2 + 60 ? 2 : 1}</div>
            <div style={{ backgroundColor: "#FFE36E", borderRadius: 18, borderTopRightRadius: 4, overflow: "hidden", width: 330 }}>
              <div style={{ height: 160, backgroundImage: `url(${src(S.thumb)})`, backgroundSize: "cover", backgroundPosition: "center" }} />
              <div style={{ padding: "14px 18px", fontSize: 23, fontWeight: 800, color: "#1d232a", lineHeight: 1.3 }}>{S.title}</div>
              <div style={{ padding: "0 18px 14px", fontSize: 18, color: "#6b6b6b" }}>youtube.com</div>
            </div>
          </Pop>
          {cm.map(([a, t], i) => (
            <Pop key={i} at={k2 + 20 + i * 40} style={{ display: "flex", gap: 10, alignItems: "flex-start", marginBottom: 14 }}>
              <Avatar n={a} size={44} /><div style={{ backgroundColor: "white", borderRadius: 16, padding: "10px 16px", fontSize: 24, color: "#1d232a", fontWeight: 600 }}>{t}</div>
            </Pop>
          ))}
        </Phone>
      </AbsoluteFill>
      <AbsoluteFill style={{ left: 820, width: 1100, justifyContent: "center", alignItems: "center", flexDirection: "column", paddingBottom: 200, fontFamily: FONT }}>
        <div style={{ opacity: interpolate(frame - 14, [0, 6], [0, 1], clamp), scale: String(interpolate(cta, [0, 1], [0.6, 1]) * pulse),
          display: "flex", alignItems: "center", gap: 22, backgroundColor: GOLD, color: "#1a1a1a", borderRadius: 80, padding: "26px 54px",
          fontSize: 64, fontWeight: 900, boxShadow: "0 0 50px rgba(242,193,78,0.55)" }}>
          <svg width={62} height={62} viewBox="0 0 24 24"><path d="M18 16a3 3 0 0 0-2.4 1.2l-6.7-3.4a3 3 0 0 0 0-1.6l6.7-3.4A3 3 0 1 0 15 7l-6.7 3.4a3 3 0 1 0 0 3.2L15 17a3 3 0 1 0 3-1z" fill="#1a1a1a" /></svg>
          {S.cta}
        </div>
        <div style={{ marginTop: 34, color: "white", fontSize: 46, fontWeight: 700, opacity: interpolate(frame - k1, [0, 10], [0, 1], clamp) }}>
          {S.line1[0]}<span style={{ color: GOLD }}>{S.line1[1]}</span>
        </div>
        <div style={{ marginTop: 22, color: "#ffb4b4", fontSize: 40, fontWeight: 700, opacity: interpolate(frame - k2, [0, 10], [0, 1], clamp) }}>{S.line2}</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
// 엔딩 카드. ep_content.end = { bg, q: [흰색, 금색, 흰색], sub }. 두 번째 문장에 sub, 세 번째 문장에 구독·좋아요
const End: React.FC<{ keys: Keys; dur: number }> = ({ keys, dur }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const E = C.end; const k1 = keys[1]?.[0] ?? 90, k2 = keys[2]?.[0] ?? 180;
  const s = spring({ frame: frame - k2, fps, config: { damping: 12 } });
  return (
    <AbsoluteFill style={{ backgroundColor: "black", fontFamily: FONT }}>
      <Img src={src(E.bg ?? C.bg)} style={{ position: "absolute", width: "100%", height: "100%", objectFit: "cover", filter: "brightness(0.4)",
        scale: String(interpolate(frame, [0, dur], [1.05, 1.12], clamp)) }} />
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", flexDirection: "column", paddingBottom: 170 }}>
        <div style={{ color: "white", fontSize: 84, fontWeight: 900, marginBottom: 30, textShadow: "0 6px 30px rgba(0,0,0,0.6)", opacity: interpolate(frame, [4, 14], [0, 1], clamp) }}>
          {E.q[0]}<span style={{ color: GOLD }}>{E.q[1]}</span>{E.q[2]}</div>
        <div style={{ color: "#e6e6e6", fontSize: 48, fontWeight: 700, marginBottom: 44, opacity: interpolate(frame - k1, [0, 10], [0, 1], clamp) }}>{E.sub}</div>
        <div style={{ display: "flex", gap: 30, scale: String(interpolate(s, [0, 1], [0.7, 1])), opacity: interpolate(frame - k2, [0, 6], [0, 1], clamp) }}>
          <div style={{ backgroundColor: RED, color: "white", fontSize: 50, fontWeight: 900, borderRadius: 60, padding: "16px 50px" }}>구독</div>
          <div style={{ backgroundColor: "white", color: "#1d232a", fontSize: 50, fontWeight: 900, borderRadius: 60, padding: "16px 50px" }}>좋아요</div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------- 메인 ----------
const node = (s: Scene, dur: number) => {
  const a = s.args; const keys = (s.keys ?? [[0, null]]) as Keys;
  switch (s.type) {
    case "img": return <ImgK img={a[0]} keys={(s.keys ?? [[0, a[1]]]) as Keys} dur={dur} />;
    case "cover": return <Cover ch={a[0]} label={a[1]} title={a[2]} img={a[3]} dur={dur} />;
    case "moral": return <Moral img={a[0]} text={a[1]} dur={dur} />;
    case "text": return <Moral img={a[1]} text={a[0]} dur={dur} />;
    case "chat": return <Chat name={a[0]} keys={keys} dur={dur} />;
    case "receipt": return <Receipt keys={keys} dur={dur} />;
    case "extras": return <Extras keys={keys} dur={dur} />;
    case "compare": return <Compare keys={keys} dur={dur} name={a[0]} />;
    case "recap": return <Recap keys={keys} dur={dur} />;
    case "check": return <Check keys={keys} dur={dur} />;
    case "share": return <Share keys={keys} />;
    case "end": return <End keys={keys} dur={dur} />;
    default: return <AbsoluteFill style={{ backgroundColor: "black" }} />;
  }
};
const pick = (prev: Scene, next: Scene) => {
  if (next.type === "cover") return { p: wipe({ direction: "from-left" }) as any, d: 18 };
  if (prev.type === "cover") return { p: fade() as any, d: 16 };
  return { p: fade() as any, d: 14 };
};
const Seg: React.FC<{ tl: any; audio: string; fadeIn?: boolean; fadeOut?: boolean }> = ({ tl, audio, fadeIn, fadeOut }) => {
  const frame = useCurrentFrame();
  const scenes = tl.scenes as Scene[];
  const subs = tl.subs as { start: number; end: number; text: string }[];
  const total = tl.total as number;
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
      <Audio src={src(audio)} />
      {fadeIn ? <AbsoluteFill style={{ backgroundColor: "black", opacity: interpolate(frame, [0, 16], [1, 0], clamp), pointerEvents: "none" }} /> : null}
      {fadeOut ? <AbsoluteFill style={{ backgroundColor: "black", opacity: interpolate(frame, [total - 14, total - 1], [0, 1], clamp), pointerEvents: "none" }} /> : null}
    </AbsoluteFill>
  );
};
export const EpOpening: React.FC = () => <Seg tl={A} audio="a.wav" fadeIn fadeOut />;
export const EpBody: React.FC = () => <Seg tl={B} audio="body.wav" fadeIn />;

// ---------- 섬네일 (1280x720): 이미지 + 아래 검은 그라데이션 + 두 줄 카피. [노란색] {노란색+크게} ----------
const Y = "#FFE03A";
const Rich: React.FC<{ t: string; big: number }> = ({ t, big }) => (
  <>{t.split(/(\[[^\]]+\]|\{[^}]+\})/g).map((p, i) =>
    p.startsWith("[") ? <span key={i} style={{ color: Y }}>{p.slice(1, -1)}</span> :
    p.startsWith("{") ? <span key={i} style={{ color: Y, fontSize: big }}>{p.slice(1, -1)}</span> : <span key={i}>{p}</span>)}</>
);
export const EpThumb: React.FC<{ img: string; top: string; bottom: string; pos?: string; topSize?: number; bottomSize?: number }> = ({ img, top, bottom, pos = "center 25%", topSize = 74, bottomSize }) => {
  const n = bottom.replace(/[\[\]{}]/g, "").length;
  const bs = bottomSize ?? Math.min(118, Math.floor(1190 / Math.max(1, n)));
  return (
    <AbsoluteFill style={{ backgroundColor: "black", fontFamily: FONT }}>
      <Img src={src(img)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: pos }} />
      <AbsoluteFill style={{ background: "linear-gradient(to top, rgba(0,0,0,0.92) 0%, rgba(0,0,0,0.85) 30%, rgba(0,0,0,0) 58%)" }} />
      <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 34 }}>
        <div style={{ fontSize: topSize, fontWeight: 900, color: "white", lineHeight: 1.1, letterSpacing: -1, WebkitTextStroke: "12px black", paintOrder: "stroke fill" }}>
          <Rich t={top} big={Math.round(topSize * 1.22)} />
        </div>
        <div style={{ fontSize: bs, fontWeight: 900, color: "white", lineHeight: 1.12, letterSpacing: -2, WebkitTextStroke: "16px black", paintOrder: "stroke fill",
          textShadow: "0 8px 24px rgba(0,0,0,0.6)", whiteSpace: "pre-line", textAlign: "center" }}>
          <Rich t={bottom} big={Math.round(bs * 1.17)} />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
