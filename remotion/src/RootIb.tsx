// 골프의 이면 루트. 섬네일 3안의 문구는 에피소드마다 바꿈 (3편 예시)
import React from "react";
import { Composition, Still } from "remotion";
import { Ib, IB_FRAMES } from "./Ibyeon";
import { IbThumb } from "./IbThumb";
export const RootIb: React.FC = () => (
  <>
    <Composition id="Ib" component={Ib} durationInFrames={IB_FRAMES} fps={30} width={1920} height={1080} />
    <Still id="IbThumbA" component={IbThumb} width={1920} height={1080} defaultProps={{ left: "s01.png", right: "s02.png", lab: ["제주", "후쿠오카"], l1: "엔화 19년 만에 최저인데", l2: "제주가 72만 원 더 쌌다", tag: "2박 3일", stamp: "반전" }} />
    <Still id="IbThumbB" component={IbThumb} width={1920} height={1080} defaultProps={{ left: "s04.png", right: "s05.png", lab: ["24만 원", "7만 원"], l1: "그린피는 일본이 3배 싼데", l2: "영수증 끝까지 뽑아 보니", tag: "54홀", stamp: "총액" }} />
    <Still id="IbThumbC" component={IbThumb} width={1920} height={1080} defaultProps={{ left: "s18.png", l1: "후쿠오카 7만 원의 함정", l2: "패키지면 제주가 이긴다", tag: "영수증 5줄" }} />
  </>
);
