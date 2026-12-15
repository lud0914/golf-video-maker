// 에피소드 공통 컴포지션 ("요즘 골프 줄였다는 사람" 편부터 쓰는 방식). 렌더·미리보기는 src/index_ep.ts를 진입점으로 씁니다.
//   EpOpening : 오프닝 (a_tl.json)        EpPpl : 조인성공 PPL (ppl_tl.json)
//   EpBody    : 본문·정리·셀프 체크·엔딩 (body_tl.json)   EpThumb : 섬네일 1280x720
// 타임라인 JSON과 ep_content.json은 scripts/ep_build.py가 만듭니다.
import React from "react";
import { Composition } from "remotion";
import "./common";
import { EpOpening, EpBody, EpThumb, A_FRAMES, B_FRAMES } from "./Episode";
import { EpPpl, PPL_FRAMES } from "./EpPpl";

export const RootEp: React.FC = () => (
  <>
    <Composition id="EpOpening" component={EpOpening} durationInFrames={A_FRAMES} fps={30} width={1920} height={1080} />
    <Composition id="EpPpl" component={EpPpl} durationInFrames={PPL_FRAMES} fps={30} width={1920} height={1080} />
    <Composition id="EpBody" component={EpBody} durationInFrames={B_FRAMES} fps={30} width={1920} height={1080} />
    <Composition id="EpThumb" component={EpThumb as any} defaultProps={{ img: "t1.png", top: "", bottom: "" }} durationInFrames={1} fps={30} width={1280} height={720} />
  </>
);
