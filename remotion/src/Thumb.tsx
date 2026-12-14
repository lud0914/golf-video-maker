// 섬네일 1280x720 — 웹툰풍 이미지 + 아래 검은 그라데이션 + 두 줄 카피
// 카피 표기: [노란색]  {노란색 + 더 크게}
// 아랫줄 글자 크기는 글자 수에 맞춰 자동으로 줄어듭니다(최대 118px).
// 렌더: npx remotion still src/index.ts Thumb out/thumb.jpg --image-format=jpeg --jpeg-quality=92 --props='{"img":"t1.png","top":"...","bottom":"..."}'
import React from "react";
import { AbsoluteFill, Img } from "remotion";
import { FONT, src } from "./common";

const Y = "#FFE03A";
const Rich: React.FC<{ t: string; big: number }> = ({ t, big }) => (
  <>{t.split(/(\[[^\]]+\]|\{[^}]+\})/g).map((p, i) =>
    p.startsWith("[") ? <span key={i} style={{ color: Y }}>{p.slice(1, -1)}</span> :
    p.startsWith("{") ? <span key={i} style={{ color: Y, fontSize: big }}>{p.slice(1, -1)}</span> : <span key={i}>{p}</span>)}</>
);
export const Thumb: React.FC<{ img: string; top: string; bottom: string; pos?: string }> = ({ img, top, bottom, pos = "center 25%" }) => {
  const n = bottom.replace(/[\[\]{}]/g, "").length;
  const bs = Math.min(118, Math.floor(1190 / n));
  return (
    <AbsoluteFill style={{ backgroundColor: "black", fontFamily: FONT }}>
      <Img src={src(img)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: pos }} />
      <AbsoluteFill style={{ background: "linear-gradient(to top, rgba(0,0,0,0.92) 0%, rgba(0,0,0,0.85) 30%, rgba(0,0,0,0) 58%)" }} />
      <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 34 }}>
        <div style={{ fontSize: 74, fontWeight: 900, color: "white", lineHeight: 1.1, letterSpacing: -1, WebkitTextStroke: "12px black", paintOrder: "stroke fill" }}>
          <Rich t={top} big={90} />
        </div>
        <div style={{ fontSize: bs, fontWeight: 900, color: "white", lineHeight: 1.12, letterSpacing: -2, WebkitTextStroke: "16px black", paintOrder: "stroke fill",
          textShadow: "0 8px 24px rgba(0,0,0,0.6)" }}>
          <Rich t={bottom} big={Math.round(bs * 1.17)} />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
