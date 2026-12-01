import React from 'react';
import {Composition, continueRender, delayRender, staticFile} from 'remotion';
import {Ep01, FPS, TOTAL} from './Ep01';
import {Ep01Fmt} from './Ep01Fmt';

const h = delayRender('font');
new FontFace('Anton', `url(${staticFile('Anton.ttf')})`).load().then((ff) => {
  document.fonts.add(ff); continueRender(h);
});

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Ep01" component={Ep01} durationInFrames={TOTAL} fps={FPS} width={1080} height={1920} />
    <Composition id="Ep01Fmt" component={Ep01Fmt} durationInFrames={TOTAL} fps={FPS} width={1080} height={1920} />
  </>
);
