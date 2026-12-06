import React from 'react';
import {Composition} from 'remotion';
import {AD_DURATION, AdProps, EventPlannerAd} from './EventPlannerAd';
import ads from './data/monthAds.json';

export const RemotionRoot: React.FC = () => (
  <Composition
    id="EventPlannerAd"
    component={EventPlannerAd}
    durationInFrames={AD_DURATION}
    fps={30}
    width={1080}
    height={1920}
    defaultProps={(ads as AdProps[])[0]}
  />
);
