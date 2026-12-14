// 컴포지션 등록
//   Ep2Opening : 오프닝 예시(대사·화면이 에피소드 2에 맞춰져 있음 — 새 에피소드마다 내용 교체)
//   Ep2Ppl     : 조인성공 PPL (ppl_tl.json)
//   Ep2Body    : 본문 장들 (body_tl.json)
//   Ep2Tail    : 마무리 장·정리·셀프 체크·CTA·엔딩 (tail_tl.json)
//   Thumb      : 섬네일 1280x720
// 렌더한 구간은 scripts/render_and_join.sh 순서로 이어 붙입니다.
import React from "react";
import { Composition } from "remotion";
import "./common";
import { Ep2Opening, OP_FRAMES } from "./Ep2Opening";
import { Ppl, PPL_FRAMES } from "./Ppl";
import { Body, BODY_FRAMES } from "./Body";
import { Tail, TAIL_FRAMES } from "./Tail";
import { Thumb } from "./Thumb";

export const Root: React.FC = () => (
  <>
    <Composition id="Ep2Opening" component={Ep2Opening} durationInFrames={OP_FRAMES} fps={30} width={1920} height={1080} />
    <Composition id="Ep2Ppl" component={Ppl} durationInFrames={PPL_FRAMES} fps={30} width={1920} height={1080} />
    <Composition id="Ep2Body" component={Body} durationInFrames={BODY_FRAMES} fps={30} width={1920} height={1080} />
    <Composition id="Ep2Tail" component={Tail} durationInFrames={TAIL_FRAMES} fps={30} width={1920} height={1080} />
    <Composition id="Thumb" component={Thumb as any} defaultProps={{ img: "t1.png", top: "", bottom: "" }} durationInFrames={1} fps={30} width={1280} height={720} />
  </>
);
