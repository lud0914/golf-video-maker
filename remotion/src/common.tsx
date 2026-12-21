// 공통 요소: 폰트, 색상, 자막, 메신저(휴대폰) 화면, 투표 카드, 채팅 목록
import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, continueRender, delayRender } from "remotion";
import { loadFont } from "@remotion/fonts";

export const FONT = "NotoKR";
const h = delayRender("font");
loadFont({ family: FONT, url: staticFile("NotoSansKR.ttf"), weight: "100 900" })
  .then(() => continueRender(h))
  .catch(() => continueRender(h));

export const GOLD = "#F2C14E";
export const RED = "#E5484D";
export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const src = (f: string) => staticFile("e2/" + f);

// ---------- 자막 (69px, 검은 외곽선 10px, 따옴표 안은 금색) ----------
// 줄바꿈 규칙 (2026-12-16 사용자 지정): 한 줄 22자, 두 줄까지. "\n"을 넣으면 그 자리에서 나눔.
// 자동으로 나눌 때는 쉼표·마침표 뒤를 먼저 고르고, 두 줄 길이를 비슷하게 맞춤.
// 숫자와 단위("두 번", "열일곱 타", "한 박자"), 이름과 호칭("윤희 씨"), 꾸미는 말과 받는 말("첫 퍼트", "그 한마디")은 떼지 않음.
const NUM = /^(한|두|세|네|다섯|여섯|일곱|여덟|아홉|열|스무|서른|마흔|쉰|예순|일흔|여든|아흔|백|천|첫|그|이|저|몇|내|두세|[0-9.,]+[a-zA-Z%]*|.*(하나|둘|셋|넷|다섯|여섯|일곱|여덟|아홉|열|스물|십|백|천))[,.]?$/;
const UNIT = /^(번|타|홀|박자|개|명|미터|걸음|년|시간|가지|분|초|살|잔|장|사람|씨|m|타를|타입니다)/;
export const wrap = (t: string, mx = 22) => {
  if (t.includes("\n")) return t.split("\n");
  if (t.length <= mx) return [t];
  let best = -1, cost = Infinity;
  for (let i = 1; i < t.length - 1; i++) {
    if (t[i] !== " ") continue;
    const a = t.slice(0, i), b = t.slice(i + 1);
    const pw = a.split(" ").pop() ?? "", nw = b.split(" ")[0] ?? "";
    let c = Math.abs(a.length - b.length);
    if (/[,.?!]$/.test(a)) c -= 12;
    if (NUM.test(pw.replace(/["']/g, "")) && !/[,.?!]$/.test(pw)) c += 100;
    if (UNIT.test(nw.replace(/["']/g, ""))) c += 100;
    if (a.length > mx + 1 || b.length > mx + 1) c += 50;
    if (a.length < 5 || b.length < 5) c += 30;
    if (c < cost) { cost = c; best = i; }
  }
  return best < 0 ? [t] : [t.slice(0, best), t.slice(best + 1)];
};
export const Sub: React.FC<{ text: string; dur: number }> = ({ text, dur }) => {
  const frame = useCurrentFrame();
  // 따옴표로 감싼 부분만 금색: 줄이 나뉘어도 글자 단위로 색을 정함
  const col: boolean[] = []; let q = false;
  for (const ch of text) { if (ch === '"') { col.push(true); q = !q; } else col.push(q); }
  const lines = wrap(text); let off = 0;
  const render = (l: string) => {
    const start = text.indexOf(l, off); off = start + l.length;
    const spans: React.ReactNode[] = []; let cur = ""; let c = col[start] ?? false;
    for (let i = 0; i < l.length; i++) {
      const ci = col[start + i] ?? false;
      if (ci !== c) { spans.push(<span key={i} style={{ color: c ? GOLD : "white" }}>{cur}</span>); cur = ""; c = ci; }
      cur += l[i];
    }
    spans.push(<span key="e" style={{ color: c ? GOLD : "white" }}>{cur}</span>);
    return spans;
  };
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 48 }}>
      <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 69, lineHeight: 1.32, textAlign: "center", WebkitTextStroke: "10px black", paintOrder: "stroke fill",
        opacity: interpolate(frame, [0, 5, dur - 4, dur], [0, 1, 1, 0], clamp),
        translate: `0px ${interpolate(frame, [0, 7], [14, 0], { ...clamp, easing: Easing.out(Easing.cubic) })}px` }}>
        {lines.map((l, i) => <div key={i}>{render(l)}</div>)}
      </div>
    </AbsoluteFill>
  );
};

// ---------- 메신저 UI ----------
const AV: Record<string, string> = { 박: "#5B8DEF", 이: "#E57373", 최: "#81C784", 정: "#FFB74D", 김: "#9575CD", 나: "#26A69A" };
export const Avatar: React.FC<{ n: string; size?: number }> = ({ n, size = 58 }) => (
  <div style={{ width: size, height: size, borderRadius: size * 0.38, backgroundColor: AV[n] ?? "#999", color: "white",
    display: "flex", alignItems: "center", justifyContent: "center", fontSize: size * 0.45, fontWeight: 800, flexShrink: 0 }}>{n}</div>
);
export const Pop: React.FC<{ at: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ at, children, style }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - at, fps, config: { damping: 14, stiffness: 160 } });
  return (
    <div style={{ opacity: interpolate(frame - at, [0, 5], [0, 1], clamp), scale: String(interpolate(p, [0, 1], [0.85, 1])),
      translate: `0px ${interpolate(p, [0, 1], [24, 0])}px`, ...style }}>{children}</div>
  );
};
export const Phone: React.FC<{ title: string; children: React.ReactNode; bg?: string }> = ({ title, children, bg = "#C3D2DD" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame, fps, config: { damping: 200 } });
  return (
    <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center", paddingTop: 30 }}>
      <div style={{ width: 500, height: 760, borderRadius: 64, backgroundColor: "#0c0c0e", padding: 14, boxShadow: "0 30px 80px rgba(0,0,0,0.6)",
        translate: `0px ${interpolate(p, [0, 1], [120, 0])}px`, opacity: interpolate(frame, [0, 8], [0, 1], clamp), fontFamily: FONT }}>
        <div style={{ width: "100%", height: "100%", borderRadius: 52, backgroundColor: bg, overflow: "hidden", display: "flex", flexDirection: "column", wordBreak: "keep-all" }}>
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
export const BlurBg: React.FC<{ img: string; dim?: number }> = ({ img, dim = 0.45 }) => {
  const frame = useCurrentFrame();
  return (
    <Img src={src(img)} style={{ position: "absolute", width: "100%", height: "100%", objectFit: "cover",
      filter: `blur(14px) brightness(${dim})`, scale: String(interpolate(frame, [0, 300], [1.1, 1.18], clamp)) }} />
  );
};

// ---------- 정리 구간에서 쓰는 투표 카드 / 채팅 목록 ----------
const NAMES = ["박총무", "이OO", "최OO", "김OO"];
export const Poll: React.FC = () => {
  const frame = useCurrentFrame();
  const fadeAt = 70;
  return (
    <AbsoluteFill style={{ backgroundColor: "black" }}>
      <BlurBg img="o4.png" dim={0.4} />
      <Phone title="토요일 정기 라운드  4">
        <Pop at={4} style={{ backgroundColor: "white", borderRadius: 22, padding: "24px 26px", marginBottom: 20 }}>
          <div style={{ fontSize: 20, color: "#b8860b", fontWeight: 800, marginBottom: 6 }}>투표</div>
          <div style={{ fontSize: 28, fontWeight: 800, color: "#1d232a", marginBottom: 18 }}>2월 정기 라운드 참석</div>
          {NAMES.map((n, i) => {
            const ghost = i === 3;
            const o = ghost ? interpolate(frame, [fadeAt, fadeAt + 30], [1, 0.12], clamp) : 1;
            const strike = ghost ? interpolate(frame, [fadeAt, fadeAt + 18], [0, 100], clamp) : 0;
            return (
              <Pop key={i} at={14 + i * 7} style={{ display: "flex", alignItems: "center", gap: 14, padding: "10px 0",
                borderTop: i ? "1px solid #eef1f4" : "none", opacity: o }}>
                <Avatar n={n[0]} size={44} />
                <div style={{ position: "relative", fontSize: 26, color: "#1d232a", flex: 1 }}>
                  {n}
                  <div style={{ position: "absolute", left: 0, top: "52%", height: 3, width: `${strike}%`, backgroundColor: "#d33" }} />
                </div>
                <div style={{ fontSize: 22, color: "#2e7d32", fontWeight: 700 }}>{ghost ? "" : "참석"}</div>
              </Pop>
            );
          })}
        </Pop>
      </Phone>
    </AbsoluteFill>
  );
};
export const RoomList: React.FC = () => {
  const Row: React.FC<{ title: string; prev: string; at: number; n?: boolean; dim?: boolean; avs: string[] }> = ({ title, prev, at, n, dim, avs }) => (
    <Pop at={at} style={{ display: "flex", gap: 16, alignItems: "center", padding: "18px 6px", opacity: dim ? 0.45 : 1 }}>
      <div style={{ width: 64, height: 64, display: "flex", flexWrap: "wrap", gap: 2 }}>{avs.map((a, i) => <Avatar key={i} n={a} size={31} />)}</div>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 27, fontWeight: 800, color: "#1d232a" }}>{title}</div>
        <div style={{ fontSize: 22, color: "#5d6b77", marginTop: 4 }}>{prev}</div>
      </div>
      {n ? <div style={{ backgroundColor: RED, color: "white", fontSize: 20, fontWeight: 800, borderRadius: 20, padding: "4px 12px" }}>N</div> : null}
    </Pop>
  );
  return (
    <AbsoluteFill style={{ backgroundColor: "black" }}>
      <BlurBg img="o4.png" dim={0.4} />
      <Phone title="채팅" bg="#F4F6F8">
        <div style={{ flex: 1 }} />
        <Row title="토요일 멤버  3" prev="한 자리는 조인으로 채우죠 ㅎㅎ" at={12} n avs={["박", "이", "최"]} />
        <Row title="토요일 정기 라운드  4" prev="2월 투표 올렸습니다" at={0} dim avs={["박", "이", "최", "김"]} />
        <Row title="골프 동기 모임" prev="사진" at={0} dim avs={["박", "정", "최", "이"]} />
        <div style={{ flex: 2 }} />
      </Phone>
    </AbsoluteFill>
  );
};
