// 골프의 이면 섬네일: 좌우 분할 + 빨간 세로선, 아래 검정 띠 두 줄(흰/노랑), 오른쪽 위 검정 상자 태그, 빨간 도장
// 이미지는 public/<dir>/ 의 장면 사진을 그대로 씀 (추가 생성 비용 없음). 렌더: npx remotion still bundle_ib IbThumbA thumb.jpg --scale=0.6667
import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { FONT } from "./common";
import CONTENT from "./ib_content.json";
const Y = "#FFD43B"; const RED = "#E03131";
const src = (f: string) => staticFile(`${(CONTENT as any).dir}/${f}`);
type P = { left: string; right?: string; l1: string; l2: string; tag: string; stamp?: string; lab?: [string, string] };
export const IbThumb: React.FC<P> = ({ left, right, l1, l2, tag, stamp, lab }) => (
  <AbsoluteFill style={{ backgroundColor: "black", fontFamily: FONT }}>
    {right ? (
      <>
        <Img src={src(left)} style={{ position: "absolute", left: 0, top: 0, width: 960, height: 1080, objectFit: "cover" }} />
        <Img src={src(right)} style={{ position: "absolute", left: 960, top: 0, width: 960, height: 1080, objectFit: "cover" }} />
        <div style={{ position: "absolute", left: 952, top: 0, width: 16, height: 1080, backgroundColor: RED }} />
      </>
    ) : <Img src={src(left)} style={{ position: "absolute", width: "100%", height: "100%", objectFit: "cover" }} />}
    {lab ? (<>
      <div style={{ position: "absolute", left: 40, top: 40, backgroundColor: "rgba(0,0,0,0.75)", color: "white", fontSize: 72, fontWeight: 900, padding: "6px 26px" }}>{lab[0]}</div>
      <div style={{ position: "absolute", left: 1000, top: 40, backgroundColor: "rgba(0,0,0,0.75)", color: "white", fontSize: 72, fontWeight: 900, padding: "6px 26px" }}>{lab[1]}</div>
    </>) : null}
    <div style={{ position: "absolute", right: 40, top: lab ? 160 : 40, backgroundColor: "black", color: Y, fontSize: 84, fontWeight: 900, padding: "10px 30px" }}>{tag}</div>
    {stamp ? <div style={{ position: "absolute", right: 70, top: lab ? 330 : 210, border: `10px solid ${RED}`, color: RED, fontSize: 110, fontWeight: 900, padding: "0 26px",
      rotate: "-10deg", backgroundColor: "rgba(255,255,255,0.88)" }}>{stamp}</div> : null}
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 380, backgroundColor: "rgba(0,0,0,0.92)", display: "flex", flexDirection: "column", justifyContent: "center", paddingLeft: 60 }}>
      <div style={{ color: "white", fontSize: 128, fontWeight: 900, lineHeight: 1.15, letterSpacing: -3 }}>{l1}</div>
      <div style={{ color: Y, fontSize: 138, fontWeight: 900, lineHeight: 1.15, letterSpacing: -3 }}>{l2}</div>
    </div>
  </AbsoluteFill>
);
