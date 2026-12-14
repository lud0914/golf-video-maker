// 오프닝 (약 41초)
// 단톡방 알림 → 투표에서 이름 빠짐 → "손절은 싸우면서 오지 않습니다" → 악수 → 휴대폰 내려놓기
// → 그 사람만 빠진 새 방 → 제목 카드 → 카트 안의 남자
// 장면 전환 시점은 op_units.json(나레이션 문장별 시작·끝 초)에서 계산합니다.
import React from "react";
import { AbsoluteFill, Easing, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { wipe } from "@remotion/transitions/wipe";
import U from "./op_units.json";

const FONT = "NotoKR";
const GOLD = "#F2C14E";
const SUB_SIZE = 69;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const FPS = 30, LEAD = 0.5, TAIL = 1.2;
const f = (s: number) => Math.round(s * FPS);
const st = (i: number) => f(LEAD + U[i].s);
export const OP_FRAMES = f(LEAD + U[U.length - 1].e + TAIL);

// ---------- 휴대폰 ----------
const AV: Record<string, string> = { 박: "#5B8DEF", 이: "#E57373", 최: "#81C784", 정: "#FFB74D", 김: "#9575CD" };
const Avatar: React.FC<{ n: string; size?: number }> = ({ n, size = 58 }) => (
  <div style={{ width: size, height: size, borderRadius: size * 0.38, backgroundColor: AV[n] ?? "#999", color: "white",
    display: "flex", alignItems: "center", justifyContent: "center", fontSize: size * 0.45, fontWeight: 800, flexShrink: 0 }}>{n}</div>
);
const Pop: React.FC<{ at: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ at, children, style }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const p = spring({ frame: frame - at, fps, config: { damping: 14, stiffness: 160 } });
  return <div style={{ opacity: interpolate(frame - at, [0, 5], [0, 1], clamp), scale: interpolate(p, [0, 1], [0.85, 1]),
    translate: `0px ${interpolate(p, [0, 1], [24, 0])}px`, ...style }}>{children}</div>;
};
const Msg: React.FC<{ n: string; name: string; text: string; at: number; time?: string }> = ({ n, name, text, at, time = "오후 9:12" }) => (
  <Pop at={at} style={{ display: "flex", gap: 14, marginBottom: 22, alignItems: "flex-start" }}>
    <Avatar n={n} />
    <div>
      <div style={{ fontSize: 22, color: "#3b4752", marginBottom: 6 }}>{name}</div>
      <div style={{ display: "flex", alignItems: "flex-end", gap: 8 }}>
        <div style={{ backgroundColor: "white", borderRadius: 18, borderTopLeftRadius: 4, padding: "14px 20px", fontSize: 30, color: "#1d232a", maxWidth: 340, lineHeight: 1.35 }}>{text}</div>
        <div style={{ fontSize: 17, color: "#5d6b77", whiteSpace: "nowrap" }}>{time}</div>
      </div>
    </div>
  </Pop>
);
const Sys: React.FC<{ text: string; at: number; hl?: boolean }> = ({ text, at, hl }) => {
  const frame = useCurrentFrame();
  const glow = hl ? interpolate(frame - at, [6, 16, 40], [0, 1, 0.35], clamp) : 0;
  return (
    <Pop at={at} style={{ display: "flex", justifyContent: "center", margin: "8px 0 24px" }}>
      <div style={{ backgroundColor: `rgba(40,52,64,${0.35 + glow * 0.45})`, color: "white", fontSize: 24, padding: "10px 24px", borderRadius: 40,
        boxShadow: hl ? `0 0 ${30 * glow}px rgba(242,193,78,${glow})` : "none" }}>{text}</div>
    </Pop>
  );
};
const Phone: React.FC<{ title: string; children: React.ReactNode; bg?: string }> = ({ title, children, bg = "#C3D2DD" }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const p = spring({ frame, fps, config: { damping: 200 } });
  return (
    <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center", paddingTop: 30 }}>
      <div style={{ width: 500, height: 760, borderRadius: 64, backgroundColor: "#0c0c0e", padding: 14, boxShadow: "0 30px 80px rgba(0,0,0,0.6)",
        translate: `0px ${interpolate(p, [0, 1], [120, 0])}px`, opacity: interpolate(frame, [0, 8], [0, 1], clamp), fontFamily: FONT }}>
        <div style={{ width: "100%", height: "100%", borderRadius: 52, backgroundColor: bg, overflow: "hidden", display: "flex", flexDirection: "column" }}>
          <div style={{ height: 120, paddingTop: 52, paddingLeft: 28, paddingRight: 28, display: "flex", alignItems: "center", gap: 14,
            backgroundColor: "rgba(255,255,255,0.35)", fontSize: 28, fontWeight: 700, color: "#1d232a" }}>
            <span style={{ fontSize: 34, fontWeight: 400 }}>‹</span>{title}
          </div>
          <div style={{ flex: 1, padding: "26px 24px", display: "flex", flexDirection: "column", justifyContent: "flex-end" }}>{children}</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
const BlurBg: React.FC<{ img: string; dim?: number }> = ({ img, dim = 0.45 }) => {
  const frame = useCurrentFrame();
  return <Img src={staticFile("e2/" + img)} style={{ position: "absolute", width: "100%", height: "100%", objectFit: "cover",
    filter: `blur(14px) brightness(${dim})`, scale: interpolate(frame, [0, 300], [1.1, 1.18], clamp) }} />;
};

// ---------- 장면 ----------
const ChatLeft: React.FC = () => {
  const frame = useCurrentFrame();
  const sysAt = f(LEAD + 0.9);
  const typeOn = st(1) - st(0) + 18, typeOff = typeOn + 45;
  const dots = Math.floor(frame / 8) % 3;
  return (
    <AbsoluteFill style={{ backgroundColor: "black" }}>
      <BlurBg img="o4.png" />
      <Phone title="토요일 정기 라운드  4">
        <Msg n="박" name="박총무" text="이번 주 라운드 다들 수고 많으셨습니다" at={0} time="오후 8:41" />
        <Msg n="이" name="이OO" text="사진 잘 나왔네요 ㅎㅎ" at={0} time="오후 8:47" />
        <Sys text="김OO님이 나갔습니다." at={sysAt} hl />
        <div style={{ height: 60, opacity: frame > typeOn && frame < typeOff ? 1 : 0, display: "flex", gap: 14, alignItems: "center" }}>
          <Avatar n="최" size={46} />
          <div style={{ backgroundColor: "white", borderRadius: 18, padding: "10px 18px", fontSize: 30, color: "#7a8792", letterSpacing: 4 }}>
            {["•  ", "• •", "•••"][dots]}
          </div>
        </div>
      </Phone>
    </AbsoluteFill>
  );
};
const NAMES = ["박총무", "이OO", "최OO", "김OO"];
const Poll: React.FC = () => {
  const frame = useCurrentFrame();
  const fadeAt = st(3) - st(2) + 10;
  return (
    <AbsoluteFill style={{ backgroundColor: "black" }}>
      <BlurBg img="o4.png" dim={0.4} />
      <Phone title="토요일 정기 라운드  3">
        <Pop at={4} style={{ backgroundColor: "white", borderRadius: 22, padding: "24px 26px", marginBottom: 20 }}>
          <div style={{ fontSize: 20, color: GOLD, fontWeight: 800, marginBottom: 6, filter: "brightness(0.8)" }}>투표</div>
          <div style={{ fontSize: 28, fontWeight: 800, color: "#1d232a", marginBottom: 18 }}>1월 정기 라운드 참석</div>
          {NAMES.map((n, i) => {
            const at = 14 + i * 7; const ghost = i === 3;
            const o = ghost ? interpolate(frame, [fadeAt, fadeAt + 30], [1, 0.12], clamp) : 1;
            const strike = ghost ? interpolate(frame, [fadeAt, fadeAt + 18], [0, 100], clamp) : 0;
            return (
              <Pop key={i} at={at} style={{ display: "flex", alignItems: "center", gap: 14, padding: "10px 0", borderTop: i ? "1px solid #eef1f4" : "none", opacity: o }}>
                <Avatar n={n[0]} size={44} />
                <div style={{ position: "relative", fontSize: 26, color: "#1d232a", flex: 1 }}>
                  {n}
                  <div style={{ position: "absolute", left: 0, top: "52%", height: 3, width: `${strike}%`, backgroundColor: "#d33" }} />
                </div>
                <div style={{ fontSize: 22, color: ghost ? "#aab4bd" : "#2e7d32", fontWeight: 700 }}>{ghost ? "" : "참석"}</div>
              </Pop>
            );
          })}
        </Pop>
      </Phone>
    </AbsoluteFill>
  );
};
const TextCard: React.FC<{ dur: number }> = ({ dur }) => {
  const frame = useCurrentFrame();
  const words = ["손절은", "싸우면서", "오지", "않습니다"];
  return (
    <AbsoluteFill style={{ backgroundColor: "#07090a", justifyContent: "center", alignItems: "center", fontFamily: FONT }}>
      <div style={{ fontSize: 96, fontWeight: 900, color: "white", scale: interpolate(frame, [0, dur], [1, 1.06], clamp) }}>
        {words.map((w, i) => {
          const d = 6 + i * 9;
          return <span key={i} style={{ display: "inline-block", marginRight: "0.3em", color: i === 0 ? GOLD : "white",
            opacity: interpolate(frame - d, [0, 10], [0, 1], clamp), filter: `blur(${interpolate(frame - d, [0, 12], [14, 0], clamp)}px)` }}>{w}</span>;
        })}
      </div>
    </AbsoluteFill>
  );
};
const ImgScene: React.FC<{ img: string; dur: number; mode?: "in" | "out" }> = ({ img, dur, mode = "in" }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ backgroundColor: "black", overflow: "hidden" }}>
      <Img src={staticFile("e2/" + img)} style={{ width: "100%", height: "100%", objectFit: "cover",
        scale: interpolate(frame, [0, dur], mode === "in" ? [1, 1.08] : [1.08, 1], { ...clamp, easing: Easing.inOut(Easing.sin) }),
        translate: interpolate(frame, [0, dur], mode === "in" ? ["-10px 0px", "10px -6px"] : ["10px -6px", "-10px 0px"], { ...clamp, easing: Easing.inOut(Easing.sin) }) }} />
      <AbsoluteFill style={{ background: "linear-gradient(to top, rgba(0,0,0,0.5) 0%, rgba(0,0,0,0) 28%)" }} />
    </AbsoluteFill>
  );
};
const RoomList: React.FC = () => {
  const Row: React.FC<{ title: string; prev: string; at: number; n?: boolean; dim?: boolean; avs: string[] }> = ({ title, prev, at, n, dim, avs }) => (
    <Pop at={at} style={{ display: "flex", gap: 16, alignItems: "center", padding: "18px 6px", opacity: dim ? 0.45 : 1 }}>
      <div style={{ width: 64, height: 64, display: "flex", flexWrap: "wrap", gap: 2 }}>{avs.map((a, i) => <Avatar key={i} n={a} size={31} />)}</div>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 27, fontWeight: 800, color: "#1d232a" }}>{title}</div>
        <div style={{ fontSize: 22, color: "#5d6b77", marginTop: 4 }}>{prev}</div>
      </div>
      {n ? <div style={{ backgroundColor: "#e5484d", color: "white", fontSize: 20, fontWeight: 800, borderRadius: 20, padding: "4px 12px" }}>N</div> : null}
    </Pop>
  );
  return (
    <AbsoluteFill style={{ backgroundColor: "black" }}>
      <BlurBg img="o4.png" dim={0.4} />
      <Phone title="채팅" bg="#F4F6F8">
        <div style={{ flex: 1 }} />
        <Row title="토요일 멤버  3" prev="한 자리는 조인으로 채우죠 ㅎㅎ" at={12} n avs={["박", "이", "최"]} />
        <Row title="토요일 정기 라운드  3" prev="김OO님이 나갔습니다." at={0} dim avs={["박", "이", "최"]} />
        <Row title="골프 동기 모임" prev="사진" at={0} dim avs={["박", "정", "최", "이"]} />
        <div style={{ flex: 2 }} />
      </Phone>
    </AbsoluteFill>
  );
};
const Title: React.FC<{ dur: number; subAt: number }> = ({ dur, subAt }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const ln = spring({ frame: frame - 4, fps, config: { damping: 200 } });
  const L = [["골프", "단톡방에서"], ["조용히", "손절당하는", "사람들"]];
  let k = 0;
  return (
    <AbsoluteFill style={{ backgroundColor: "black", fontFamily: FONT }}>
      <Img src={staticFile("e2/o5.png")} style={{ position: "absolute", width: "100%", height: "100%", objectFit: "cover",
        filter: "blur(6px) brightness(0.42)", scale: interpolate(frame, [0, dur], [1.08, 1.16], clamp) }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 30%, rgba(0,0,0,0.7) 100%)" }} />
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", flexDirection: "column", paddingBottom: 90 }}>
        <div style={{ height: 3, width: interpolate(ln, [0, 1], [0, 220]), backgroundColor: GOLD, marginBottom: 40 }} />
        {L.map((l, li) => (
          <div key={li} style={{ fontSize: li ? 118 : 84, fontWeight: 900, color: "white", lineHeight: 1.25, textShadow: "0 8px 30px rgba(0,0,0,0.6)" }}>
            {l.map((w, i) => { const d = 8 + 6 * k++; return (
              <span key={i} style={{ display: "inline-block", marginRight: "0.28em", color: w === "손절당하는" ? GOLD : "white",
                opacity: interpolate(frame - d, [0, 8], [0, 1], clamp),
                translate: `0px ${interpolate(frame - d, [0, 12], [50, 0], { ...clamp, easing: Easing.out(Easing.cubic) })}px`,
                filter: `blur(${interpolate(frame - d, [0, 10], [12, 0], clamp)}px)` }}>{w}</span>); })}
          </div>
        ))}
        <div style={{ marginTop: 36, fontSize: 48, fontWeight: 700, color: GOLD, letterSpacing: 2,
          opacity: interpolate(frame - subAt, [0, 12], [0, 1], clamp), translate: `0px ${interpolate(frame - subAt, [0, 14], [20, 0], clamp)}px` }}>
          그들에게는 공통점이 있습니다
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------- 자막 ----------
const wrap = (t: string, mx = 22) => {
  if (t.length <= mx) return [t];
  const sp: number[] = []; for (let i = 0; i < t.length; i++) if (t[i] === " ") sp.push(i);
  const mid = t.length / 2; const i = sp.reduce((a, b) => (Math.abs(b - mid) < Math.abs(a - mid) ? b : a), sp[0]);
  return [t.slice(0, i), t.slice(i + 1)];
};
export const Sub: React.FC<{ text: string; dur: number }> = ({ text, dur }) => {
  const frame = useCurrentFrame();
  const parts = (l: string) => l.split(/("[^"]*"?)/g).map((p, i) => <span key={i} style={{ color: p.startsWith('"') ? GOLD : "white" }}>{p}</span>);
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 48 }}>
      <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: SUB_SIZE, lineHeight: 1.32, textAlign: "center",
        WebkitTextStroke: "10px black", paintOrder: "stroke fill",
        opacity: interpolate(frame, [0, 5, dur - 4, dur], [0, 1, 1, 0], clamp),
        translate: `0px ${interpolate(frame, [0, 7], [14, 0], { ...clamp, easing: Easing.out(Easing.cubic) })}px` }}>
        {wrap(text).map((l, i) => <div key={i}>{parts(l)}</div>)}
      </div>
    </AbsoluteFill>
  );
};

// ---------- 메인 ----------
export const Ep2Opening: React.FC = () => {
  const cuts = [0, st(2), st(4), st(5), st(6), st(7), st(8), st(10), OP_FRAMES];
  const D = 14;
  const sc = (i: number, dur: number) => [
    <ChatLeft />, <Poll />, <TextCard dur={dur} />, <ImgScene img="o1.png" dur={dur} />, <ImgScene img="o2.png" dur={dur} mode="out" />,
    <RoomList />, <Title dur={dur} subAt={st(9) - st(8)} />, <ImgScene img="o3.png" dur={dur} />][i];
  const items: React.ReactNode[] = [];
  for (let i = 0; i < 8; i++) {
    const last = i === 7;
    const dur = cuts[i + 1] - cuts[i] + (last ? 0 : D);
    items.push(<TransitionSeries.Sequence key={"s" + i} durationInFrames={dur}>{sc(i, dur)}</TransitionSeries.Sequence>);
    if (!last) items.push(<TransitionSeries.Transition key={"t" + i}
      presentation={(i === 5 ? wipe({ direction: "from-left" }) : fade()) as any}
      timing={linearTiming({ durationInFrames: D, easing: Easing.inOut(Easing.cubic) })} />);
  }
  // 화면에 같은 문구가 크게 나오는 문장(4: 손절은…, 8·9: 제목 카드)은 자막을 숨깁니다
  const subs = U.map((u, i) => ({ i, s: st(i), e: i + 1 < U.length ? st(i + 1) : f(LEAD + u.e + 0.3), t: u.text }))
    .filter((x) => x.i !== 4 && x.i !== 8 && x.i !== 9);
  return (
    <AbsoluteFill style={{ backgroundColor: "black" }}>
      <TransitionSeries>{items}</TransitionSeries>
      {subs.map((s) => (
        <Sequence key={s.i} from={s.s} durationInFrames={s.e - s.s} layout="absolute-fill"><Sub text={s.t} dur={s.e - s.s} /></Sequence>
      ))}
      <Sequence from={f(LEAD)}><Audio src={staticFile("e2/op.wav")} /></Sequence>
    </AbsoluteFill>
  );
};
