// 조인성공 PPL (오프닝과 본문 사이): 금색 배너 → 메시지 카드 → 브랜드 카드
// 나레이션 4문장 기준: 0 배너 문장 / 1 메시지 문장(자막 표시) / 2 슬로건 / 3 브랜드 문구
// 영상마다 바꾸는 것은 ep_content.json의 ppl = { bg, card: [윗줄, 아랫줄], bannerTop(선택: 배너가 얼굴을 가릴 때 세로 위치, 기본 70) } 뿐입니다.
// 브랜드 문구는 모든 영상에서 고정: "골프 조인 성공률 1위 / 조인성공" + 하단 단서 "* 내부 회원 조사 결과"
import React from "react";
import { AbsoluteFill, Easing, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import P from "./ppl_tl.json";
import CONTENT from "./ep_content.json";
import { FONT, GOLD, clamp, Sub } from "./common";

const C = CONTENT as any;
const src = (f: string) => staticFile(`${C.dir}/${f}`);
const BRAND = { banner: "잠깐, 소개해 드릴 곳이 있어요", slogan: "원하는 조인이 성사되는 곳", claim: ["골프 조인 성공률", "1위"], name: "조인성공",
  note: "* 내부 회원 조사 결과", ...(C.ppl?.brand ?? {}) };
const FPS = 30, LEAD = 0.4, TAIL = 0.9;
const f = (s: number) => Math.round(s * FPS);
const U = (P as any).units as { text: string; s: number; e: number }[];
const st = (i: number) => f(LEAD + U[i].s);
export const PPL_FRAMES = f(LEAD + (P as any).dur + TAIL);
const BG = C.ppl?.bg ?? C.bg;

const Word: React.FC<{ children: string; delay: number; color?: string }> = ({ children, delay, color = "white" }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const p = spring({ frame: frame - delay, fps, config: { damping: 16, stiffness: 120 } });
  return <span style={{ display: "inline-block", marginRight: "0.28em", color, opacity: interpolate(frame - delay, [0, 8], [0, 1], clamp),
    translate: `0px ${interpolate(p, [0, 1], [50, 0])}px`, filter: `blur(${interpolate(frame - delay, [0, 10], [12, 0], clamp)}px)` }}>{children}</span>;
};
const Kb: React.FC<{ dur: number; banner: number }> = ({ dur, banner }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const b = spring({ frame: frame - 6, fps, config: { damping: 15 } });
  return (
    <AbsoluteFill style={{ backgroundColor: "black", overflow: "hidden", fontFamily: FONT }}>
      <Img src={src(BG)} style={{ width: "100%", height: "100%", objectFit: "cover",
        scale: String(interpolate(frame, [0, dur], [1.04, 1.16], { ...clamp, easing: Easing.inOut(Easing.sin) })) }} />
      <AbsoluteFill style={{ background: "linear-gradient(to top, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0) 30%)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: C.ppl?.bannerTop ?? 70, display: "flex", justifyContent: "center",
        opacity: interpolate(frame, [4, 12, banner, banner + 10], [0, 1, 1, 0], clamp), translate: `0px ${interpolate(b, [0, 1], [-60, 0])}px` }}>
        <div style={{ backgroundColor: GOLD, color: "#1a1a1a", fontSize: 58, fontWeight: 900, borderRadius: 60, padding: "16px 50px", boxShadow: "0 10px 40px rgba(0,0,0,0.4)" }}>{BRAND.banner}</div>
      </div>
    </AbsoluteFill>
  );
};
// 영상 주제에 맞춘 메시지 카드 (윗줄 검정, 아랫줄 금색)
const Panel: React.FC<{ dur: number }> = ({ dur }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const up = spring({ frame: frame - 2, fps, config: { damping: 16 } });
  const [l1, l2] = (C.ppl?.card ?? ["", ""]) as [string, string];
  let k = 0;
  return (
    <AbsoluteFill style={{ backgroundColor: "black", fontFamily: FONT }}>
      <Img src={src(BG)} style={{ position: "absolute", width: "100%", height: "100%", objectFit: "cover", filter: "blur(12px) brightness(0.35)",
        scale: String(interpolate(frame, [0, dur], [1.1, 1.16], clamp)) }} />
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", flexDirection: "column", paddingBottom: 170 }}>
        <div style={{ backgroundColor: "rgba(255,255,255,0.96)", borderRadius: 40, borderBottomLeftRadius: 8, padding: "44px 70px", boxShadow: "0 30px 80px rgba(0,0,0,0.55)",
          translate: `0px ${interpolate(up, [0, 1], [70, 0])}px`, opacity: interpolate(frame, [0, 8], [0, 1], clamp) }}>
          <div style={{ fontSize: 92, fontWeight: 900, lineHeight: 1.28 }}>{l1.split(" ").map((w, i) => <Word key={i} delay={4 + 3 * k++} color="#1d232a">{w}</Word>)}</div>
          <div style={{ fontSize: 92, fontWeight: 900, lineHeight: 1.28 }}>{l2.split(" ").map((w, i) => <Word key={i} delay={7 + 3 * k++} color="#b8860b">{w}</Word>)}</div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
const BrandCard: React.FC<{ dur: number; at: number }> = ({ dur, at }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const ln = spring({ frame: frame - 4, fps, config: { damping: 200 } });
  const ul = spring({ frame: frame - at - 22, fps, config: { damping: 200 } });
  const words = (BRAND.claim[0] as string).split(" ");
  return (
    <AbsoluteFill style={{ backgroundColor: "black", fontFamily: FONT }}>
      <Img src={src(BG)} style={{ position: "absolute", width: "100%", height: "100%", objectFit: "cover", filter: "blur(14px) brightness(0.32)",
        scale: String(interpolate(frame, [0, dur], [1.12, 1.2], clamp)) }} />
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", flexDirection: "column", paddingBottom: 120,
        scale: String(interpolate(frame, [0, 24], [0.94, 1], { ...clamp, easing: Easing.out(Easing.cubic) })) }}>
        <div style={{ display: "flex", alignItems: "center", gap: 22, marginBottom: 28, opacity: interpolate(frame, [2, 12], [0, 1], clamp) }}>
          <div style={{ height: 3, width: interpolate(ln, [0, 1], [0, 90]), backgroundColor: GOLD }} />
          <div style={{ color: GOLD, fontSize: 50, fontWeight: 700, letterSpacing: 4 }}>{BRAND.slogan}</div>
          <div style={{ height: 3, width: interpolate(ln, [0, 1], [0, 90]), backgroundColor: GOLD }} />
        </div>
        <div style={{ fontSize: 60, fontWeight: 800, color: "white", marginBottom: 4 }}>
          {words.map((w, i) => <Word key={i} delay={at + 3 * i}>{w}</Word>)}<Word delay={at + 3 * words.length + 1} color={GOLD}>{BRAND.claim[1]}</Word>
        </div>
        <div style={{ fontSize: 190, fontWeight: 900, color: "white", lineHeight: 1.1, letterSpacing: -4, textShadow: "0 10px 40px rgba(0,0,0,0.6)" }}>
          <Word delay={at + 14}>{BRAND.name}</Word>
        </div>
        <div style={{ height: 8, width: interpolate(ul, [0, 1], [0, 640]), backgroundColor: GOLD, borderRadius: 4, marginTop: 6 }} />
      </AbsoluteFill>
      {BRAND.note ? <div style={{ position: "absolute", left: 0, right: 0, bottom: 44, textAlign: "center", color: "rgba(255,255,255,0.78)", fontSize: 28, fontWeight: 500,
        opacity: interpolate(frame - at, [0, 10], [0, 1], clamp) }}>{BRAND.note}</div> : null}
    </AbsoluteFill>
  );
};
// 끝에서 검은 화면으로 → 본문은 검은 화면에서 밝아지며 시작
const FadeOut: React.FC = () => {
  const frame = useCurrentFrame();
  return <AbsoluteFill style={{ backgroundColor: "black", opacity: interpolate(frame, [PPL_FRAMES - 16, PPL_FRAMES - 1], [0, 1], clamp) }} />;
};
export const EpPpl: React.FC = () => {
  const cuts = [0, st(1), st(2), PPL_FRAMES];
  const D = 20;
  const items: React.ReactNode[] = [];
  const nodes = (i: number, dur: number) => [<Kb dur={dur} banner={st(1) - 14} />, <Panel dur={dur} />, <BrandCard dur={dur} at={Math.max(8, st(3) - st(2))} />][i];
  for (let i = 0; i < 3; i++) {
    const last = i === 2; const dur = cuts[i + 1] - cuts[i] + (last ? 0 : D);
    items.push(<TransitionSeries.Sequence key={"s" + i} durationInFrames={dur}>{nodes(i, dur)}</TransitionSeries.Sequence>);
    if (!last) items.push(<TransitionSeries.Transition key={"t" + i} presentation={fade() as any}
      timing={linearTiming({ durationInFrames: D, easing: Easing.inOut(Easing.cubic) })} />);
  }
  // 배너·브랜드 카드에 같은 문구가 크게 나오는 문장(0, 2, 3)은 자막 생략
  return (
    <AbsoluteFill style={{ backgroundColor: "black" }}>
      <TransitionSeries>{items}</TransitionSeries>
      <Sequence from={st(1)} durationInFrames={st(2) - st(1)} layout="absolute-fill"><Sub text={U[1].text} dur={st(2) - st(1)} /></Sequence>
      <Sequence from={f(LEAD)}><Audio src={src("ppl.wav")} /></Sequence>
      <FadeOut />
    </AbsoluteFill>
  );
};
