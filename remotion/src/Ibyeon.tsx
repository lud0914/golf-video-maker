// 골프의 이면 채널 편집 컴포넌트
// 타임라인: ib_tl.json (ep_build.py <구간들> ib 1.5 → body_tl 형식), 화면 문구: ib_content.json
// 장면 종류: img / vid / bill / bars / board / line / toc / chat / ppl / rule / vote / end
// 구역 표시는 "PART 01" (CHAPTER라는 말은 쓰지 않음)
import React from "react";
import { AbsoluteFill, Img, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import TL from "./ib_tl.json";
import CONTENT from "./ib_content.json";
import { FONT, clamp } from "./common";

const C = CONTENT as any;
const T = TL as any;
export const IB_FRAMES = T.total as number;
const SKY = "#3CC8F0";
const RED = "#E03131";
const src = (f: string) => staticFile(`${C.dir}/${f}`);
type Keys = [number, string | null][];
const XF = 12; // 디졸브 길이

const fadeIn = (f: number, d = 8) => interpolate(f, [0, d], [0, 1], clamp);
const up = (f: number, fps: number) => interpolate(spring({ frame: f, fps, config: { damping: 200 } }), [0, 1], [40, 0]);

const Bg: React.FC<{ img: string; dur: number; dim?: number; blur?: number }> = ({ img, dur, dim = 0.38, blur = 12 }) => {
  const frame = useCurrentFrame();
  return <Img src={src(img)} style={{ position: "absolute", width: "100%", height: "100%", objectFit: "cover",
    filter: `blur(${blur}px) brightness(${dim})`, scale: String(interpolate(frame, [0, dur], [1.08, 1.12], clamp)) }} />;
};

// ---------- 사진: 천천히 확대 1.00→1.06 ----------
const DX: Record<string, number> = { L: 1.2, R: -1.2, IN: 0, OUT: 0 };
const Photo: React.FC<{ img: string; keys: Keys; dur: number }> = ({ img, keys, dur }) => {
  const frame = useCurrentFrame();
  const s = interpolate(frame, [0, dur], [1.0, 1.06], clamp);
  const pose = keys[0]?.[1] ?? "IN";
  const x = interpolate(frame, [0, dur], [0, DX[pose] ?? 0], clamp);
  return (
    <AbsoluteFill style={{ backgroundColor: "black", overflow: "hidden" }}>
      <Img src={src(img)} style={{ width: "100%", height: "100%", objectFit: "cover", scale: String(s), translate: `${x}% 0%` }} />
      <AbsoluteFill style={{ background: "linear-gradient(to top, rgba(0,0,0,0.6) 0%, rgba(0,0,0,0) 32%)" }} />
    </AbsoluteFill>
  );
};

// ---------- 실사 영상 클립: 원래 속도(최소 0.85배)로 재생하고, 장면이 더 길면 클립 마지막 프레임에서 멈춘 채 천천히 확대 ----------
// 24fps 클립을 0.5배 이하로 늘리면 프레임이 겹쳐 끊겨 보이므로 느린 재생으로 길이를 맞추지 않음
// ep_content.clips[파일] = 클립 길이(초). 마지막 프레임은 public/<dir>/<파일 이름>_last.jpg
const Clip: React.FC<{ file: string; dur: number }> = ({ file, dur }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const len = (C.clips?.[file] ?? 4) * fps - 2;
  const rate = Math.max(0.85, Math.min(1, len / dur));
  const playF = Math.floor(len / rate);
  const sc = String(interpolate(frame, [0, dur], [1.0, 1.05], clamp));
  const hold = playF < dur;
  return (
    <AbsoluteFill style={{ backgroundColor: "black", overflow: "hidden" }}>
      {hold ? <Img src={src(file.replace(".mp4", "_last.jpg"))} style={{ position: "absolute", width: "100%", height: "100%", objectFit: "cover", scale: sc }} /> : null}
      {frame < playF ? (
        <AbsoluteFill style={{ opacity: hold ? interpolate(frame, [playF - 6, playF], [1, 0], clamp) : 1 }}>
          <OffthreadVideo src={src(file)} muted playbackRate={rate} style={{ width: "100%", height: "100%", objectFit: "cover", scale: sc }} />
        </AbsoluteFill>
      ) : null}
      <AbsoluteFill style={{ background: "linear-gradient(to top, rgba(0,0,0,0.6) 0%, rgba(0,0,0,0) 32%)" }} />
    </AbsoluteFill>
  );
};

// ---------- 영수증 카드: 흰 종이, 검정 숫자, 합계는 빨강 ----------
const Bill: React.FC<{ name: string; keys: Keys; dur: number }> = ({ name, keys, dur }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const B = C.bills[name]; const rows = B.rows as [string, string][];
  const last = keys.length > 1 ? keys[keys.length - 1][0] : Math.floor(dur * 0.55);
  const kt = (j: number) => (keys[Math.min(j, keys.length - 1)]?.[0] ?? 0);
  const rEnd = B.total ? Math.max(20, last - 6) : Math.max(20, last + 10);
  const rowAt = (i: number) => (B.at ? kt(B.at[i]) + 6 + 9 * (B.at as number[]).slice(0, i).filter((x: number) => x === B.at[i]).length : Math.round(8 + ((rEnd - 8) * i) / Math.max(1, rows.length)));
  const ta = B.totalAt != null ? kt(B.totalAt) + 24 : keys.length > 1 ? last : Math.floor(dur * 0.55);
  const tp = spring({ frame: frame - ta, fps, config: { damping: 11, stiffness: 170 } });
  return (
    <AbsoluteFill style={{ fontFamily: FONT, justifyContent: "center", alignItems: "center", paddingBottom: 200 }}>
      <Bg img={B.bg ?? C.bg} dur={dur} />
      <div style={{ position: "relative", width: 1040, backgroundColor: "#fbfaf6", borderRadius: 10, padding: "30px 56px 28px",
        boxShadow: "0 30px 80px rgba(0,0,0,0.55)", opacity: fadeIn(frame), translate: `0px ${up(frame, fps)}px` }}>
        <div style={{ fontSize: 46, fontWeight: 900, color: "#111" }}>{B.title}</div>
        {B.sub ? <div style={{ fontSize: 30, fontWeight: 600, color: "#777", marginTop: 6 }}>{B.sub}</div> : null}
        <div style={{ borderTop: "3px solid #111", marginTop: 18 }} />
        {rows.map(([l, v], i) => {
          const d = rowAt(i);
          return (
            <div key={i} style={{ display: "flex", alignItems: "baseline", borderBottom: "2px dashed #cfcac0", padding: rows.length > 3 ? "8px 2px" : "12px 2px",
              opacity: fadeIn(frame - d, 6), translate: `${interpolate(frame - d, [0, 8], [-24, 0], clamp)}px 0px` }}>
              <div style={{ fontSize: rows.length > 3 ? 40 : 44, fontWeight: 700, color: "#222", flex: 1 }}>{l}</div>
              <div style={{ fontSize: 50, fontWeight: 900, color: "#111", fontVariantNumeric: "tabular-nums" }}>{v}</div>
            </div>
          );
        })}
        {B.total ? (
          <div style={{ display: "flex", alignItems: "baseline", marginTop: 12, opacity: fadeIn(frame - ta, 5) }}>
            <div style={{ fontSize: 46, fontWeight: 900, color: "#111", flex: 1 }}>{B.total[0]}</div>
            <div style={{ fontSize: rows.length > 3 ? 82 : 92, fontWeight: 900, color: RED, fontVariantNumeric: "tabular-nums",
              scale: String(interpolate(tp, [0, 1], [1.4, 1])), transformOrigin: "100% 60%" }}>{B.total[1]}</div>
          </div>
        ) : null}
      </div>
    </AbsoluteFill>
  );
};

// ---------- 막대 비교 ----------
const Bars: React.FC<{ name: string; keys: Keys; dur: number }> = ({ name, keys, dur }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const B = C.bars[name]; const rows = B.rows as [string, number, string][];
  const mx = Math.max(...rows.map((r) => r[1]));
  const at = (i: number) => (keys.length > i + 1 ? keys[i + 1][0] : 12 + i * 22);
  const noteAt = (keys.length > 1 ? keys[keys.length - 1][0] : Math.floor(dur * 0.6)) + 18;
  return (
    <AbsoluteFill style={{ fontFamily: FONT, justifyContent: "center", alignItems: "center", paddingBottom: 150 }}>
      <Bg img={B.bg ?? C.bg} dur={dur} dim={0.3} />
      <div style={{ position: "relative", width: 1500 }}>
        <div style={{ fontSize: 60, fontWeight: 900, color: "white", marginBottom: 46, opacity: fadeIn(frame) }}>{B.title}</div>
        {rows.map(([l, v, t], i) => {
          const d = at(i); const g = spring({ frame: frame - d, fps, config: { damping: 200 }, durationInFrames: 26 });
          return (
            <div key={i} style={{ display: "flex", alignItems: "center", marginBottom: 34, opacity: fadeIn(frame - d, 5) }}>
              <div style={{ width: 330, fontSize: 48, fontWeight: 800, color: "white" }}>{l}</div>
              <div style={{ flex: 1, display: "flex", alignItems: "center" }}>
                <div style={{ height: 92, width: `${(v / mx) * 66 * g}%`, backgroundColor: i === 0 ? RED : "#f2f2f2", borderRadius: 6 }} />
                <div style={{ marginLeft: 26, fontSize: 62, fontWeight: 900, color: "white", fontVariantNumeric: "tabular-nums", opacity: g, whiteSpace: "nowrap" }}>{t}</div>
              </div>
            </div>
          );
        })}
        {B.note ? <div style={{ marginTop: 14, marginLeft: 330, display: "inline-block", backgroundColor: RED, color: "white", fontSize: 54, fontWeight: 900,
          padding: "8px 30px", borderRadius: 6, opacity: fadeIn(frame - noteAt, 6), scale: String(interpolate(spring({ frame: frame - noteAt, fps, config: { damping: 10 } }), [0, 1], [1.4, 1])) }}>{B.note}</div> : null}
      </div>
    </AbsoluteFill>
  );
};

// ---------- 영수증 나란히 ----------
const Board: React.FC<{ name: string; keys: Keys; dur: number }> = ({ name, keys, dur }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const B = C.boards[name]; const cols = B.cols as [string, string, boolean][];
  const last = keys.length > 1 ? keys[keys.length - 1][0] : Math.floor(dur * 0.5);
  const w = cols.length > 2 ? 400 : 640;
  return (
    <AbsoluteFill style={{ fontFamily: FONT, justifyContent: "center", alignItems: "center", paddingBottom: 150 }}>
      <Bg img={B.bg ?? C.bg} dur={dur} dim={0.32} />
      <div style={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "center" }}>
        <div style={{ display: "flex", gap: 36 }}>
          {cols.map(([l, v, red], i) => {
            const d = 6 + i * 12;
            return (
              <div key={i} style={{ width: w, backgroundColor: "#fbfaf6", borderRadius: 10, padding: "34px 26px", textAlign: "center",
                border: red ? `8px solid ${RED}` : "8px solid transparent", boxShadow: "0 24px 60px rgba(0,0,0,0.5)",
                opacity: fadeIn(frame - d, 6), translate: `0px ${up(frame - d, fps)}px` }}>
                <div style={{ fontSize: cols.length > 2 ? 38 : 46, fontWeight: 800, color: "#333" }}>{l}</div>
                <div style={{ borderTop: "3px solid #111", margin: "16px 0 18px" }} />
                <div style={{ fontSize: cols.length > 2 ? 66 : 84, fontWeight: 900, color: red ? RED : "#111", fontVariantNumeric: "tabular-nums" }}>{v}</div>
              </div>
            );
          })}
        </div>
        {B.diff ? <div style={{ marginTop: 44, backgroundColor: RED, color: "white", fontSize: 70, fontWeight: 900, padding: "10px 40px", borderRadius: 8,
          opacity: fadeIn(frame - last, 6), scale: String(interpolate(spring({ frame: frame - last, fps, config: { damping: 10 } }), [0, 1], [1.4, 1])) }}>{B.diff}</div> : null}
        {B.note ? <div style={{ marginTop: 40, color: "white", fontSize: 42, fontWeight: 700, opacity: fadeIn(frame - last, 10) }}>
          <span style={{ color: RED }}>■</span> {B.note}</div> : null}
      </div>
    </AbsoluteFill>
  );
};

// ---------- 한 줄 카드 ----------
const Line: React.FC<{ text: string; img: string; dur: number }> = ({ text, img, dur }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const [a, b] = text.split("|");
  return (
    <AbsoluteFill style={{ fontFamily: FONT, justifyContent: "center", alignItems: "center" }}>
      <Bg img={img} dur={dur} dim={0.3} blur={10} />
      <div style={{ position: "relative", textAlign: "center" }}>
        <div style={{ fontSize: 96, fontWeight: 900, color: "white", opacity: fadeIn(frame - 4), translate: `0px ${up(frame - 4, fps)}px` }}>{a}</div>
        <div style={{ fontSize: 112, fontWeight: 900, color: SKY, marginTop: 10, opacity: fadeIn(frame - 14), translate: `0px ${up(frame - 14, fps)}px` }}>{b}</div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- 목차 ----------
const Toc: React.FC<{ keys: Keys; dur: number }> = ({ keys, dur }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const items = C.toc as string[]; const k1 = keys[1]?.[0] ?? Math.floor(dur / 2);
  return (
    <AbsoluteFill style={{ fontFamily: FONT, justifyContent: "center", alignItems: "center", paddingBottom: 140 }}>
      <Bg img={C.bg} dur={dur} dim={0.28} />
      <div style={{ position: "relative", display: "flex", gap: 70, alignItems: "center" }}>
        <div>
          {items.map((t, i) => {
            const d = 6 + i * 9;
            return (
              <div key={i} style={{ display: "flex", alignItems: "baseline", gap: 26, marginBottom: 16, opacity: fadeIn(frame - d, 6), translate: `${interpolate(frame - d, [0, 10], [-30, 0], clamp)}px 0px` }}>
                <div style={{ fontSize: 40, fontWeight: 900, color: SKY, letterSpacing: 2 }}>PART {String(i + 1).padStart(2, "0")}</div>
                <div style={{ fontSize: 58, fontWeight: 900, color: "white" }}>{t}</div>
              </div>
            );
          })}
        </div>
        <div style={{ backgroundColor: "#fbfaf6", borderRadius: 10, padding: "40px 46px", opacity: fadeIn(frame - k1, 8), translate: `0px ${up(frame - k1, fps)}px`,
          boxShadow: "0 24px 60px rgba(0,0,0,0.5)" }}>
          <div style={{ fontSize: 40, fontWeight: 800, color: "#555" }}>{C.tocTag ?? "+ 실전"}</div>
          <div style={{ fontSize: 64, fontWeight: 900, color: "#111" }}>실전 기준 <span style={{ color: RED }}>3</span></div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- 단톡방 ----------
const Chat: React.FC<{ keys: Keys; dur: number }> = ({ dur }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const K = C.chat; const msgs = K.msgs as [string, string][];
  return (
    <AbsoluteFill style={{ fontFamily: FONT, justifyContent: "center", alignItems: "center", paddingBottom: 150 }}>
      <Bg img={K.bg} dur={dur} dim={0.4} blur={8} />
      <div style={{ position: "relative", width: 760, backgroundColor: "#b9cbdb", borderRadius: 30, padding: "26px 30px 34px", boxShadow: "0 30px 70px rgba(0,0,0,0.5)", opacity: fadeIn(frame) }}>
        <div style={{ fontSize: 30, fontWeight: 800, color: "#1d232a", marginBottom: 22 }}>{K.room}</div>
        {msgs.map(([a, t], i) => {
          const d = 10 + i * 26; const s = spring({ frame: frame - d, fps, config: { damping: 13 } });
          return (
            <div key={i} style={{ display: "flex", gap: 14, alignItems: "flex-start", marginBottom: 18, opacity: fadeIn(frame - d, 5), scale: String(interpolate(s, [0, 1], [0.85, 1])), transformOrigin: "0% 50%" }}>
              <div style={{ width: 62, height: 62, borderRadius: 22, backgroundColor: i ? "#8aa7c0" : "#c8a37a", color: "white", fontSize: 30, fontWeight: 900, display: "flex", alignItems: "center", justifyContent: "center" }}>{a}</div>
              <div style={{ backgroundColor: "white", borderRadius: 18, borderTopLeftRadius: 4, padding: "14px 22px", fontSize: 40, fontWeight: 700, color: "#1d232a" }}>{t}</div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// ---------- PPL ----------
const Ppl: React.FC<{ keys: Keys; dur: number }> = ({ keys, dur }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const P = C.ppl; const k1 = keys[1]?.[0] ?? 4;  // 첫 문장(연결 문장)은 자막만, 둘째 문장에서 브랜드 카드
  return (
    <AbsoluteFill style={{ fontFamily: FONT, justifyContent: "center", alignItems: "center" }}>
      <Bg img={P.bg} dur={dur} dim={0.3} />
      <div style={{ position: "relative", textAlign: "center" }}>
        <div style={{ fontSize: 70, fontWeight: 800, color: "white", opacity: fadeIn(frame - k1), translate: `0px ${up(frame - k1, fps)}px` }}>{P.l1}</div>
        <div style={{ fontSize: 104, fontWeight: 900, color: "white", marginTop: 16, opacity: fadeIn(frame - k1 - 26), translate: `0px ${up(frame - k1 - 26, fps)}px` }}>
          골프 조인 성공률 <span style={{ color: SKY }}>1위</span> 조인성공</div>
      </div>
      <div style={{ position: "absolute", right: 60, bottom: 40, fontSize: 30, color: "rgba(255,255,255,0.75)", fontWeight: 600, opacity: fadeIn(frame - k1 - 26) }}>{P.note}</div>
    </AbsoluteFill>
  );
};

// ---------- 실전 기준 ----------
const Rule: React.FC<{ n: number; dur: number }> = ({ n, dur }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const [a, b] = C.rules[n - 1] as [string, string];
  return (
    <AbsoluteFill style={{ fontFamily: FONT, justifyContent: "center", alignItems: "center", paddingBottom: 150 }}>
      <Bg img={C.rulesBg ?? "s19.png"} dur={dur} dim={0.3} />
      <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 60 }}>
        <div style={{ fontSize: 260, fontWeight: 900, color: SKY, lineHeight: 1, opacity: fadeIn(frame), scale: String(interpolate(spring({ frame, fps, config: { damping: 14 } }), [0, 1], [1.3, 1])) }}>{String(n).padStart(2, "0")}</div>
        <div>
          <div style={{ fontSize: 44, fontWeight: 800, color: "rgba(255,255,255,0.8)", marginBottom: 8, opacity: fadeIn(frame - 6) }}>실전 기준</div>
          <div style={{ fontSize: 96, fontWeight: 900, color: "white", opacity: fadeIn(frame - 10), translate: `0px ${up(frame - 10, fps)}px` }}>{a}</div>
          <div style={{ fontSize: 96, fontWeight: 900, color: "white", opacity: fadeIn(frame - 18), translate: `0px ${up(frame - 18, fps)}px` }}>{b}</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- 번호 댓글 ----------
const Vote: React.FC<{ keys: Keys; dur: number }> = ({ keys, dur }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const V = C.vote; const items = V.items as string[];
  const subAt = keys[5]?.[0] ?? dur - 90;
  return (
    <AbsoluteFill style={{ fontFamily: FONT, justifyContent: "center", alignItems: "center", paddingBottom: 150 }}>
      <Bg img={V.bg} dur={dur} dim={0.3} />
      <div style={{ position: "relative", width: 1300 }}>
        <div style={{ fontSize: 76, fontWeight: 900, color: "white", marginBottom: 34, opacity: fadeIn(frame) }}>{V.q}</div>
        {items.map((t, i) => {
          const d = keys[i + 1]?.[0] ?? 20 + i * 30;
          return (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 28, marginBottom: 18, opacity: fadeIn(frame - d, 6), translate: `${interpolate(spring({ frame: frame - d, fps, config: { damping: 14 } }), [0, 1], [50, 0])}px 0px` }}>
              <div style={{ width: 84, height: 84, borderRadius: 8, backgroundColor: SKY, color: "#0b1a22", fontSize: 56, fontWeight: 900, display: "flex", alignItems: "center", justifyContent: "center" }}>{i + 1}</div>
              <div style={{ fontSize: 60, fontWeight: 800, color: "white" }}>{t}</div>
            </div>
          );
        })}
        <div style={{ marginTop: 26, fontSize: 46, fontWeight: 700, color: "#ffd0d0", opacity: fadeIn(frame - subAt, 10) }}>{V.sub}</div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- 엔딩 ----------
const End: React.FC<{ keys: Keys; dur: number }> = ({ keys, dur }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const E = C.end; const k1 = keys[1]?.[0] ?? Math.floor(dur / 2);
  const s = spring({ frame: frame - 10, fps, config: { damping: 12 } });
  return (
    <AbsoluteFill style={{ fontFamily: FONT, justifyContent: "center", alignItems: "center", paddingBottom: 150 }}>
      <Bg img={E.bg} dur={dur} dim={0.42} blur={4} />
      <div style={{ position: "relative", textAlign: "center" }}>
        <div style={{ fontSize: 110, fontWeight: 900, color: "white", opacity: fadeIn(frame - 4) }}>구독하고 받아 보세요</div>
        <div style={{ display: "inline-block", marginTop: 30, backgroundColor: RED, color: "white", fontSize: 54, fontWeight: 900, borderRadius: 60, padding: "14px 56px",
          opacity: fadeIn(frame - 10), scale: String(interpolate(s, [0, 1], [0.7, 1])) }}>구독</div>
        <div style={{ marginTop: 40, fontSize: 72, fontWeight: 900, color: SKY, opacity: fadeIn(frame - k1, 10) }}>{E.line}</div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- 장 표시 (왼쪽 위) ----------
const CH_KEYS = Object.keys(C.chapters);
const chStarts = (T.scenes as any[]).reduce((m: Record<string, [number, number]>, s: any) => {
  if (CH_KEYS.includes(s.seg)) { const e = s.start + s.dur; m[s.seg] = m[s.seg] ? [m[s.seg][0], e] : [s.start, e]; }
  return m;
}, {});
const Chapter: React.FC = () => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const cur = CH_KEYS.find((k) => chStarts[k] && frame >= chStarts[k][0] && frame < chStarts[k][1]);
  if (!cur) return null;
  const [st, en] = chStarts[cur]; const f = frame - st;
  const big = spring({ frame: f - 40, fps, config: { damping: 200 }, durationInFrames: 24 }); // 처음엔 크게, 1.3초 뒤 작게
  const sc = interpolate(big, [0, 1], [1.6, 1]);
  return (
    <div style={{ position: "absolute", left: 64, top: 52, fontFamily: FONT, transformOrigin: "0% 0%", scale: String(sc),
      opacity: interpolate(frame, [st, st + 8, en - 6, en], [0, 1, 1, 0], clamp), textShadow: "0 3px 14px rgba(0,0,0,0.7)",
      backgroundColor: "rgba(0,0,0,0.42)", padding: "8px 18px 10px", borderRadius: 6 }}>
      <div style={{ fontSize: 34, fontWeight: 900, color: SKY, letterSpacing: 3 }}>PART {String(CH_KEYS.indexOf(cur) + 1).padStart(2, "0")}</div>
      <div style={{ fontSize: 52, fontWeight: 900, color: "white", marginTop: -4 }}>{C.chapters[cur]}</div>
    </div>
  );
};

// ---------- 자막: 흰색 굵게 + 검정 외곽선 ----------
const wrap = (t: string, mx = 28) => {
  if (t.length <= mx) return [t];
  const mid = t.length / 2; let best = -1, bs = 1e9;
  for (let i = 1; i < t.length - 1; i++) {
    if (t[i] !== " ") continue;
    const p = t[i - 1], n = t[i + 1];
    let sc = Math.abs(i - mid);
    if (p === "," || p === ".") sc -= 6;                       // 쉼표·마침표 뒤에서 끊기
    if (/[0-9만천억여]/.test(p) && /[0-9원곳명년배분%~]/.test(n)) sc += 40;   // "24만 2,500원", "15만 원" 같은 숫자와 단위는 붙여 둠
    if (/^\S{1}( |$)/.test(t.slice(i + 1))) sc += 8;        // 한 글자 낱말을 다음 줄 앞에 혼자 두지 않음
    if (sc < bs) { bs = sc; best = i; }
  }
  return best < 0 ? [t] : [t.slice(0, best), t.slice(best + 1)];
};

const Sub: React.FC<{ text: string; dur: number }> = ({ text, dur }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 46 }}>
      <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 64, lineHeight: 1.3, textAlign: "center", color: "white", WebkitTextStroke: "10px black", paintOrder: "stroke fill",
        opacity: interpolate(frame, [0, 4, dur - 3, dur], [0, 1, 1, 0], clamp) }}>
        {wrap(text).map((l, i) => <div key={i}>{l}</div>)}
      </div>
    </AbsoluteFill>
  );
};

const NOSUB = ["line"];
const node = (s: any) => {
  const a = s.args; const keys = (s.keys ?? [[0, a[1] ?? null]]) as Keys; const dur = s.dur;
  switch (s.type) {
    case "img": return <Photo img={a[0]} keys={keys} dur={dur + XF} />;
    case "vid": return <Clip file={a[0]} dur={dur + XF} />;
    case "bill": return <Bill name={a[0]} keys={keys} dur={dur} />;
    case "bars": return <Bars name={a[0]} keys={keys} dur={dur} />;
    case "board": return <Board name={a[0]} keys={keys} dur={dur} />;
    case "line": return <Line text={a[0]} img={a[1]} dur={dur} />;
    case "toc": return <Toc keys={keys} dur={dur} />;
    case "chat": return <Chat keys={keys} dur={dur} />;
    case "ppl": return <Ppl keys={keys} dur={dur} />;
    case "rule": return <Rule n={a[0]} dur={dur} />;
    case "vote": return <Vote keys={keys} dur={dur} />;
    case "end": return <End keys={keys} dur={dur} />;
  }
  return null;
};
const Fade: React.FC<{ children: React.ReactNode; first: boolean }> = ({ children, first }) => {
  const frame = useCurrentFrame();
  return <AbsoluteFill style={{ opacity: first ? 1 : interpolate(frame, [0, XF], [0, 1], clamp) }}>{children}</AbsoluteFill>;
};

export const Ib: React.FC = () => {
  const scenes = T.scenes as any[];
  const nosub = scenes.filter((s) => NOSUB.includes(s.type)).map((s) => [s.start, s.start + s.dur]);
  const subs = (T.subs as any[]).filter((u) => !nosub.some(([a, b]) => u.start >= a && u.start < b));
  return (
    <AbsoluteFill style={{ backgroundColor: "black" }}>
      {scenes.map((s, i) => (
        <Sequence key={i} from={Math.max(0, s.start - (i ? XF : 0))} durationInFrames={s.dur + (i ? XF : 0)}>
          <Fade first={i === 0}>{node(s)}</Fade>
        </Sequence>
      ))}
      <Chapter />
      {subs.map((u, i) => (
        <Sequence key={`s${i}`} from={u.start} durationInFrames={Math.max(1, u.end - u.start)}><Sub text={u.text} dur={u.end - u.start} /></Sequence>
      ))}
      <Audio src={src("ib.wav")} />
    </AbsoluteFill>
  );
};
