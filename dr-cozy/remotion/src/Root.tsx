import {Composition} from 'remotion';
import {Cozy} from './Cozy';
import tl from './timeline.json';
export const FPS = 30;
export const Root = () => (
  <Composition id="Cozy" component={Cozy} durationInFrames={Math.round(tl.total * FPS)} fps={FPS} width={1080} height={1920} />
);
