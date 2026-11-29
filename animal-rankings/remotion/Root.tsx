import React from 'react';
import {Composition} from 'remotion';
import {Ranking, Timeline} from './Ranking';

// Render: npx remotion render animal-rankings/remotion/index.ts Ranking out.mp4
//   --public-dir animal-rankings/<ep>/build --props animal-rankings/<ep>/build/timeline.json
export const Root: React.FC = () => (
  <Composition
    id="Ranking"
    component={Ranking as unknown as React.FC<Record<string, unknown>>}
    width={1080}
    height={1920}
    fps={30}
    durationInFrames={300}
    defaultProps={{} as Record<string, unknown>}
    calculateMetadata={({props}) => {
      const t = props as unknown as Timeline;
      return {durationInFrames: Math.round((t.total || 10) * (t.fps || 30)), fps: t.fps || 30};
    }}
  />
);
