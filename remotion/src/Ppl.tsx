// 조인성공 PPL (오프닝과 본문 사이, 약 14초)
// 구성: 금색 배너 "잠깐, 소개해 드릴 곳이 있어요" → 메시지 카드 → 브랜드 카드(원하는 조인이 성사되는 곳 / 골프 조인 성공률 1위 / 조인성공, 하단에 "* 내부 회원 조사 결과")
// 문구는 영상 주제에 맞게 Panel 텍스트와 ppl 나레이션만 바꿔 씁니다. 로고는 넣지 않습니다(1편 홍보형 결정).
import React from "react";
import { AbsoluteFill, Easing, Img, Sequence, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import P from "./ppl_tl.json";
import { FONT, GOLD, clamp, src, Sub } from "./common";

const FPS = 30, LEAD = 0.4, TAIL = 0.9;
const f = (s: number) => Math.round(s * FPS);
const U = (P as any).units as { text: string; s: number; e: number }[];
const st = (i: number) => f(LEAD + U[i].s);
export const PPL_FRAMES = f(LEAD + (P as any).dur + TAIL);
const BG = "b12.png"; // 조인으로 처음 만난 네 사람이 인사하는 밝은 장면

const Word: React.FC<{ children: string; delay: number; color?: string }> = ({ children, delay, color = "white" }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const p = spring({ frame: frame - delay, fps, config: { damping: 16, stiffness: 120 } });
  return <span style={{ display: "inline-block", marginRight: "0.28em", color, opacity: interpolate(frame - delay, [0, 8], [0, 1], clamp),
    translate: `0px ${interpolate(p, [0, 1], [50, 0])}px`, filter: `blur(${interpolate(frame - delay, [0, 10], [12, 0], clamp)}px)` }}>{children}</span>;
};
const Kb: React.FC<{ img: string; dur: number; banner?: number }> = ({ img, dur, banner }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const b = spring({ frame: frame - 6, fps, config: { damping: 15 } });
  return (
    <AbsoluteFill style={{ backgroundColor: "black", overflow: "hidden", fontFamily: FONT }}>
      <Img src={src(img)} style={{ width: "100%", height: "100%", objectFit: "cover",
        scale: String(interpolate(frame, [0, dur], [1.04, 1.16], { ...clamp, easing: Easing.inOut(Easing.sin) })) }} />
      <AbsoluteFill style={{ background: "linear-gradient(to top, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0) 30%)" }} />
      {banner !== undefined ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 70, display: "flex", justifyContent: "center",
          opacity: interpolate(frame, [4, 12, banner, banner + 10], [0, 1, 1, 0], clamp), translate: `0px ${interpolate(b, [0, 1], [-60, 0])}px` }}>
          <div style={{ backgroundColor: GOLD, color: "#1a1a1a", fontSize: 58, fontWeight: 900, borderRadius: 60, padding: "16px 50px", boxShadow: "0 10px 40px rgba(0,0,0,0.4)" }}>
            잠깐, 소개해 드릴 곳이 있어요
          </div>
        </div>) : null}
    </AbsoluteFill>
  );
};
// 영상 주제에 맞게 바꾸는 메시지 카드 (윗줄 흰색, 아랫줄 금색 강조)
const Panel: React.FC<{ dur: number }> = ({ dur }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ backgroundColor: "black", fontFamily: FONT }}>
      <Img src={src(BG)} style={{ position: "absolute", width: "100%", height: "100%", objectFit: "cover", filter: "blur(12px) brightness(0.35)",
        scale: String(interpolate(frame, [0, dur], [1.1, 1.16], clamp)) }} />
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", flexDirection: "column", paddingBottom: 60 }}>
        <div style={{ fontSize: 110, fontWeight: 900, lineHeight: 1.25 }}><Word delay={4}>투표도,</Word><Word delay={10}>총무도</Word></div>
        <div style={{ fontSize: 110, fontWeight: 900, lineHeight: 1.25 }}><Word delay={16} color={GOLD}>필요</Word><Word delay={22} color={GOLD}>없는</Word><Word delay={28}>골프</Word></div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
const BrandCard: React.FC<{ dur: number }> = ({ dur }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const ln = spring({ frame: frame - 4, fps, config: { damping: 200 } });
  const ul = spring({ frame: frame - 34, fps, config: { damping: 200 } });
  return (
    <AbsoluteFill style={{ backgroundColor: "black", fontFamily: FONT }}>
      <Img src={src(BG)} style={{ position: "absolute", width: "100%", height: "100%", objectFit: "cover", filter: "blur(14px) brightness(0.32)",
        scale: String(interpolate(frame, [0, dur], [1.12, 1.2], clamp)) }} />
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", flexDirection: "column", paddingBottom: 120,
        scale: String(interpolate(frame, [0, 24], [0.94, 1], { ...clamp, easing: Easing.out(Easing.cubic) })) }}>
        <div style={{ display: "flex", alignItems: "center", gap: 22, marginBottom: 28, opacity: interpolate(frame, [2, 12], [0, 1], clamp) }}>
          <div style={{ height: 3, width: interpolate(ln, [0, 1], [0, 90]), backgroundColor: GOLD }} />
          <div style={{ color: GOLD, fontSize: 50, fontWeight: 700, letterSpacing: 4 }}>원하는 조인이 성사되는 곳</div>
          <div style={{ height: 3, width: interpolate(ln, [0, 1], [0, 90]), backgroundColor: GOLD }} />
        </div>
        <div style={{ fontSize: 60, fontWeight: 800, color: "white", marginBottom: 4 }}>
          <Word delay={12}>골프</Word><Word delay={14}>조인</Word><Word delay={16}>성공률</Word><Word delay={20} color={GOLD}>1위</Word>
        </div>
        <div style={{ fontSize: 190, fontWeight: 900, color: "white", lineHeight: 1.1, letterSpacing: -4, textShadow: "0 10px 40px rgba(0,0,0,0.6)" }}>
          <Word delay={24}>조인성공</Word>
        </div>
        <div style={{ height: 8, width: interpolate(ul, [0, 1], [0, 640]), backgroundColor: GOLD, borderRadius: 4, marginTop: 6 }} />
      </AbsoluteFill>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 44, textAlign: "center", color: "rgba(255,255,255,0.78)", fontSize: 28, fontWeight: 500,
        opacity: interpolate(frame, [12, 22], [0, 1], clamp) }}>* 내부 회원 조사 결과</div>
    </AbsoluteFill>
  );
};
// 끝에서 검은 화면으로 → 본문은 검은 화면에서 밝아지며 시작 (덜컥거리는 컷 방지)
const FadeOut: React.FC = () => {
  const frame = useCurrentFrame();
  return <AbsoluteFill style={{ backgroundColor: "black", opacity: interpolate(frame, [PPL_FRAMES - 16, PPL_FRAMES - 1], [0, 1], clamp) }} />;
};

export const Ppl: React.FC = () => {
  const cuts = [0, st(2), st(3), PPL_FRAMES];
  const D = 20;
  const items: React.ReactNode[] = [];
  const nodes = (i: number, dur: number) => [<Kb img={BG} dur={dur} banner={st(1) - 10} />, <Panel dur={dur} />, <BrandCard dur={dur} />][i];
  for (let i = 0; i < 3; i++) {
    const last = i === 2; const dur = cuts[i + 1] - cuts[i] + (last ? 0 : D);
    items.push(<TransitionSeries.Sequence key={"s" + i} durationInFrames={dur}>{nodes(i, dur)}</TransitionSeries.Sequence>);
    if (!last) items.push(<TransitionSeries.Transition key={"t" + i} presentation={fade() as any}
      timing={linearTiming({ durationInFrames: D, easing: Easing.inOut(Easing.cubic) })} />);
  }
  // 배너·카드에 같은 문구가 크게 나오는 문장(0, 2)은 자막 생략
  const subs = U.map((u, i) => ({ i, s: st(i), e: i + 1 < U.length ? st(i + 1) : f(LEAD + u.e + 0.3), t: u.text })).filter((x) => x.i !== 0 && x.i !== 2);
  return (
    <AbsoluteFill style={{ backgroundColor: "black" }}>
      <TransitionSeries>{items}</TransitionSeries>
      {subs.map((s) => <Sequence key={s.i} from={s.s} durationInFrames={s.e - s.s} layout="absolute-fill"><Sub text={s.t} dur={s.e - s.s} /></Sequence>)}
      <Sequence from={f(LEAD)}><Audio src={src("ppl.wav")} /></Sequence>
      <FadeOut />
    </AbsoluteFill>
  );
};
