// 마무리 구간 (크레딧 없는 버전, 약 40초)
// 정리 카드 → 다섯 가지 유형 타일 → 악수 장면 → 투표에서 이름 빠짐 → 새 방 → 엔딩 카드(목소리 없음)
// 06장·셀프 체크·조인성공 멘트용 장면(Blame, Check, Brand, Share)도 들어 있습니다.
// 나레이션이 녹음되면 tail_tl.json에 해당 장면이 들어가 바로 쓰입니다.
import React from "react";
import { AbsoluteFill, Easing, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { wipe } from "@remotion/transitions/wipe";
import TL from "./tail_tl.json";
import { FONT, GOLD, RED, clamp, src, Sub, Phone, BlurBg, Poll, RoomList, Pop, Avatar } from "./common";

type Scene = { type: string; args: any[]; start: number; dur: number; keys?: [number, string | null][] };
export const TAIL_FRAMES = (TL as any).total as number;

const POSE: Record<string, { s: number; x: number; y: number }> = {
  L: { s: 1.24, x: 8, y: 0 }, R: { s: 1.24, x: -8, y: 0 }, IN: { s: 1.16, x: 0, y: -1 }, OUT: { s: 1.0, x: 0, y: 0 },
};
const ImgK: React.FC<{ img: string; keys: [number, string | null][]; dur: number }> = ({ img, keys, dur }) => {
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
    p = { s: ps[i - 1].s + (ps[i].s - ps[i - 1].s) * t, x: ps[i - 1].x + (ps[i].x - ps[i - 1].x) * t, y: ps[i - 1].y + (ps[i].y - ps[i - 1].y) * t };
  }
  return (
    <AbsoluteFill style={{ backgroundColor: "black", overflow: "hidden" }}>
      <Img src={src(img)} style={{ width: "100%", height: "100%", objectFit: "cover", scale: String(p.s), translate: `${p.x}% ${p.y}%` }} />
      <AbsoluteFill style={{ background: "linear-gradient(to top, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0) 30%)" }} />
    </AbsoluteFill>
  );
};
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

// 06장(녹음 후 사용): 상황 → 누구 탓
const BLAME = [["아이언이 짧다", "캐디 탓"], ["3퍼트", "그린 탓"], ["OB", "클럽 탓"]];
const Blame: React.FC<{ keys: [number, string | null][] }> = ({ keys }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const multi = keys.length >= 4;
  const at = multi ? [keys[0][0], keys[2][0], keys[3][0]] : [0, 12, 24];
  const quoteAt = multi ? keys[1][0] : -999;
  return (
    <AbsoluteFill style={{ backgroundColor: "#121212", fontFamily: FONT, justifyContent: "center", alignItems: "center", paddingBottom: 170 }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, #2a1c1c 0%, #0c0c0c 75%)" }} />
      <div style={{ display: "flex", flexDirection: "column", gap: 34, position: "relative" }}>
        {BLAME.map(([a, b], i) => {
          const d = at[i] + 6;
          const s = spring({ frame: frame - d, fps, config: { damping: 14 } });
          const s2 = spring({ frame: frame - d - 12, fps, config: { damping: 9, stiffness: 180 } });
          return (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 40, opacity: interpolate(frame - d, [0, 6], [0, 1], clamp),
              translate: `${interpolate(s, [0, 1], [-80, 0])}px 0px` }}>
              <div style={{ width: 520, textAlign: "right", color: "white", fontSize: 72, fontWeight: 800 }}>{a}</div>
              <div style={{ color: "#888", fontSize: 72, fontWeight: 900 }}>→</div>
              <div style={{ backgroundColor: RED, color: "white", fontSize: 72, fontWeight: 900, borderRadius: 18, padding: "6px 30px",
                scale: String(interpolate(s2, [0, 1], [1.6, 1])), opacity: interpolate(frame - d - 12, [0, 4], [0, 1], clamp) }}>{b}</div>
            </div>
          );
        })}
      </div>
      <div style={{ position: "absolute", right: 140, top: 120, backgroundColor: "white", color: "#1d232a", fontSize: 44, fontWeight: 800, borderRadius: 26,
        padding: "18px 30px", opacity: multi ? interpolate(frame, [quoteAt, quoteAt + 6, at[1] - 4, at[1] + 4], [0, 1, 1, 0], clamp) : 0, rotate: "3deg" }}>
        "언니, 몇 미터라고 했어요?"
      </div>
    </AbsoluteFill>
  );
};

// 정리: 다섯 가지 유형 타일
const TILES: [string, string | null][] = [["딴짓", "b2.png"], ["스코어 속이기", "b3.png"], ["훈수", "b5.png"], ["시간 쓰기", "b7.png"], ["순서 무시", "b8.png"], ["남 탓", "b10.png"]];
const Recap: React.FC<{ dur: number }> = ({ dur }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const W = 520, H = 292, G = 36; const x0 = (1920 - (3 * W + 2 * G)) / 2, y0 = 70;
  const step = Math.max(10, Math.floor((dur - 60) / 6));
  return (
    <AbsoluteFill style={{ backgroundColor: "#101512", fontFamily: FONT }}>
      {TILES.map(([l, img], i) => {
        const d = 6 + i * step; const s = spring({ frame: frame - d, fps, config: { damping: 14, stiffness: 140 } });
        return (
          <div key={i} style={{ position: "absolute", left: x0 + (i % 3) * (W + G), top: y0 + Math.floor(i / 3) * (H + 40), width: W, height: H, borderRadius: 18,
            overflow: "hidden", boxShadow: "0 12px 40px rgba(0,0,0,0.5)", opacity: interpolate(frame - d, [0, 8], [0, 1], clamp), scale: String(interpolate(s, [0, 1], [0.8, 1])),
            backgroundColor: "#2a1c1c" }}>
            {img ? <Img src={src(img)} style={{ width: "100%", height: "100%", objectFit: "cover" }} /> :
              <div style={{ height: "100%", display: "flex", alignItems: "center", justifyContent: "center", color: RED, fontSize: 90, fontWeight: 900 }}>→ 탓</div>}
            <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 66, backgroundColor: "rgba(0,0,0,0.75)", display: "flex",
              alignItems: "center", justifyContent: "center", color: GOLD, fontSize: 40, fontWeight: 800 }}>{String(i + 1).padStart(2, "0")}  {l}</div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// 셀프 체크(녹음 후 사용)
const CHECK = ["동반자가 어드레스할 때, 나는?", "\"그 공은 두고 가죠\" 먼저 말한 적", "요즘 라운드 초대, 예전만큼?"];
const Check: React.FC<{ keys: [number, string | null][] }> = ({ keys }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const at = [(keys[0]?.[0] ?? 0) + 40, keys[1]?.[0] ?? 150, keys[2]?.[0] ?? 270];
  return (
    <AbsoluteFill style={{ backgroundColor: "black", fontFamily: FONT }}>
      <BlurBg img="o4.png" dim={0.3} />
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", flexDirection: "column", paddingBottom: 170 }}>
        <div style={{ fontSize: 110, fontWeight: 900, color: GOLD, marginBottom: 46, opacity: interpolate(frame, [4, 14], [0, 1], clamp) }}>혹시, 나도?</div>
        {CHECK.map((c, i) => {
          const s = spring({ frame: frame - at[i], fps, config: { damping: 12 } });
          return (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 28, marginBottom: 26, opacity: interpolate(frame - at[i], [0, 6], [0, 1], clamp),
              translate: `${interpolate(s, [0, 1], [60, 0])}px 0px`, width: 1160 }}>
              <div style={{ width: 70, height: 70, borderRadius: 14, border: "5px solid white", display: "flex", alignItems: "center", justifyContent: "center",
                color: GOLD, fontSize: 56, fontWeight: 900 }}>{frame > at[i] + 12 ? "?" : ""}</div>
              <div style={{ color: "white", fontSize: 58, fontWeight: 800 }}>{c}</div>
            </div>
          );
        })}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// 조인성공 언급(녹음 후 사용): 화면 왼쪽 위 작은 로고
const Brand: React.FC<{ img: string; dur: number }> = ({ img, dur }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const s = spring({ frame: frame - (dur - 80), fps, config: { damping: 14 } });
  return (
    <AbsoluteFill style={{ backgroundColor: "black" }}>
      <ImgK img={img} keys={[[0, "IN"]]} dur={dur} />
      <div style={{ position: "absolute", left: 60, top: 60, backgroundColor: "#f7f6f2", borderRadius: 20, padding: "12px 20px", boxShadow: "0 10px 30px rgba(0,0,0,0.35)",
        opacity: interpolate(frame - (dur - 80), [0, 8], [0, 1], clamp), translate: `0px ${interpolate(s, [0, 1], [-30, 0])}px` }}>
        <Img src={staticFile("logo.png")} style={{ height: 70, display: "block" }} />
      </div>
    </AbsoluteFill>
  );
};

// 엔딩 CTA: 단톡방에 영상 링크 공유 + 댓글이 달리는 화면 + "골프 단톡방에 공유" 버튼
const Share: React.FC<{ keys: [number, string | null][] }> = ({ keys }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const k1 = keys[1]?.[0] ?? 90, k2 = keys[2]?.[0] ?? 200;
  const cta = spring({ frame: frame - k1, fps, config: { damping: 11 } });
  const pulse = 1 + 0.04 * Math.sin((frame - k1) / 5);
  return (
    <AbsoluteFill style={{ backgroundColor: "black" }}>
      <BlurBg img="o4.png" dim={0.4} />
      <AbsoluteFill style={{ left: -380 }}>
        <Phone title="토요일 정기 라운드  4">
          <Pop at={k1 + 6} style={{ alignSelf: "flex-end", display: "flex", alignItems: "flex-end", gap: 8, marginBottom: 20 }}>
            <div style={{ fontSize: 20, color: "#c9a400", fontWeight: 800 }}>{frame < k2 + 10 ? 3 : ""}</div>
            <div style={{ backgroundColor: "#FFE36E", borderRadius: 18, borderTopRightRadius: 4, overflow: "hidden", width: 330 }}>
              <div style={{ height: 160, backgroundImage: `url(${src("o3.png")})`, backgroundSize: "cover", backgroundPosition: "center" }} />
              <div style={{ padding: "14px 18px", fontSize: 24, fontWeight: 800, color: "#1d232a", lineHeight: 1.3 }}>골프 단톡방에서 조용히 손절당하는 사람들</div>
              <div style={{ padding: "0 18px 14px", fontSize: 18, color: "#6b6b6b" }}>youtube.com</div>
            </div>
          </Pop>
          <Pop at={k2 + 10} style={{ display: "flex", gap: 10, alignItems: "flex-start", marginBottom: 14 }}>
            <Avatar n="이" size={44} /><div style={{ backgroundColor: "white", borderRadius: 16, padding: "10px 16px", fontSize: 24, color: "#1d232a" }}>ㅋㅋㅋ 딱 우리 얘기네</div>
          </Pop>
          <Pop at={k2 + 40} style={{ display: "flex", gap: 10, alignItems: "flex-start", marginBottom: 14 }}>
            <Avatar n="최" size={44} /><div style={{ backgroundColor: "white", borderRadius: 16, padding: "10px 16px", fontSize: 24, color: "#1d232a" }}>누구 얘기인지 알 것 같은데요</div>
          </Pop>
        </Phone>
      </AbsoluteFill>
      <AbsoluteFill style={{ left: 820, width: 1100, justifyContent: "center", alignItems: "center", flexDirection: "column", paddingBottom: 200, fontFamily: FONT }}>
        <div style={{ opacity: interpolate(frame - k1, [0, 6], [0, 1], clamp), scale: String(interpolate(cta, [0, 1], [0.6, 1]) * pulse),
          display: "flex", alignItems: "center", gap: 22, backgroundColor: GOLD, color: "#1a1a1a", borderRadius: 80, padding: "26px 54px",
          fontSize: 64, fontWeight: 900, boxShadow: "0 0 50px rgba(242,193,78,0.55)" }}>
          <svg width={62} height={62} viewBox="0 0 24 24"><path d="M18 16a3 3 0 0 0-2.4 1.2l-6.7-3.4a3 3 0 0 0 0-1.6l6.7-3.4A3 3 0 1 0 15 7l-6.7 3.4a3 3 0 1 0 0 3.2L15 17a3 3 0 1 0 3-1z" fill="#1a1a1a" /></svg>
          골프 단톡방에 공유
        </div>
        <div style={{ marginTop: 34, color: "white", fontSize: 46, fontWeight: 700, opacity: interpolate(frame - k1, [12, 22], [0, 1], clamp) }}>
          아무 말 없이, <span style={{ color: GOLD }}>링크만</span>
        </div>
        <div style={{ marginTop: 22, color: "#ffb4b4", fontSize: 40, fontWeight: 700, opacity: interpolate(frame - k2, [0, 10], [0, 1], clamp) }}>
          누가 끝까지 댓글을 안 다는지 보세요
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// 엔딩 카드 (지금 버전에서는 목소리 없이 글자로만)
const End: React.FC<{ dur: number }> = ({ dur }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const s = spring({ frame: frame - 20, fps, config: { damping: 12 } });
  return (
    <AbsoluteFill style={{ backgroundColor: "black", fontFamily: FONT }}>
      <Img src={src("o5.png")} style={{ position: "absolute", width: "100%", height: "100%", objectFit: "cover", filter: "brightness(0.45)",
        scale: String(interpolate(frame, [0, dur], [1.05, 1.12], clamp)) }} />
      <div style={{ position: "absolute", right: 60, bottom: 50, backgroundColor: "#f7f6f2", borderRadius: 16, padding: "10px 16px",
        opacity: interpolate(frame, [40, 52], [0, 1], clamp) }}><Img src={staticFile("logo.png")} style={{ height: 56, display: "block" }} /></div>
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", flexDirection: "column", paddingBottom: 60 }}>
        <div style={{ color: "white", fontSize: 80, fontWeight: 900, marginBottom: 40, textShadow: "0 6px 30px rgba(0,0,0,0.6)" }}>
          여러분 모임에는 <span style={{ color: GOLD }}>어떤 사람</span>이 있었나요?</div>
        <div style={{ display: "flex", gap: 30, scale: String(interpolate(s, [0, 1], [0.7, 1])), opacity: interpolate(frame - 20, [0, 6], [0, 1], clamp) }}>
          <div style={{ backgroundColor: RED, color: "white", fontSize: 50, fontWeight: 900, borderRadius: 60, padding: "16px 50px" }}>구독</div>
          <div style={{ backgroundColor: "white", color: "#1d232a", fontSize: 50, fontWeight: 900, borderRadius: 60, padding: "16px 50px" }}>좋아요</div>
        </div>
        <div style={{ marginTop: 34, color: "#ddd", fontSize: 44, fontWeight: 700, opacity: interpolate(frame, [30, 42], [0, 1], clamp) }}>댓글로 들려주세요. 이름은 빼고요.</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const node = (s: Scene, dur: number) => {
  const a = s.args; const keys = s.keys ?? [[0, null]];
  switch (s.type) {
    case "img": return <ImgK img={a[0]} keys={s.keys ?? [[0, a[1]]]} dur={dur} />;
    case "cover": return <Cover ch={a[0]} label={a[1]} title={a[2]} img={a[3]} dur={dur} />;
    case "moral": return <Moral img={a[0]} text={a[1]} dur={dur} />;
    case "text": return <Moral img={a[1]} text={a[0]} dur={dur} />;
    case "blame": return <Blame keys={keys} />;
    case "recap": return <Recap dur={dur} />;
    case "poll": return <Poll />;
    case "rooms": return <RoomList />;
    case "check": return <Check keys={keys} />;
    case "brand": return <Brand img={a[0]} dur={dur} />;
    case "share": return <Share keys={keys} />;
    case "end": return <End dur={dur} />;
    default: return <AbsoluteFill style={{ backgroundColor: "black" }} />;
  }
};
const pick = (prev: Scene, next: Scene) => {
  if (next.type === "cover") return { p: wipe({ direction: "from-left" }) as any, d: 18 };
  if (prev.type === "cover") return { p: fade() as any, d: 16 };
  return { p: fade() as any, d: 14 };
};
export const Tail: React.FC = () => {
  const scenes = (TL as any).scenes as Scene[];
  const subs = (TL as any).subs as { start: number; end: number; text: string }[];
  const items: React.ReactNode[] = [];
  scenes.forEach((s, i) => {
    const nx = scenes[i + 1]; const tr = nx ? pick(s, nx) : null;
    const dur = s.dur + (tr ? tr.d : 0);
    items.push(<TransitionSeries.Sequence key={"s" + i} durationInFrames={dur}>{node(s, dur)}</TransitionSeries.Sequence>);
    if (tr) items.push(<TransitionSeries.Transition key={"t" + i} presentation={tr.p} timing={linearTiming({ durationInFrames: tr.d, easing: Easing.inOut(Easing.cubic) })} />);
  });
  return (
    <AbsoluteFill style={{ backgroundColor: "black" }}>
      <TransitionSeries>{items}</TransitionSeries>
      {subs.map((s, i) => (
        <Sequence key={"sub" + i} from={s.start} durationInFrames={Math.max(1, s.end - s.start)} layout="absolute-fill"><Sub text={s.text} dur={s.end - s.start} /></Sequence>
      ))}
      <Audio src={src("tail.wav")} />
    </AbsoluteFill>
  );
};
