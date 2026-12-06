import {AbsoluteFill, Audio, OffthreadVideo, staticFile, useCurrentFrame, Easing} from 'remotion';
import tl from './timeline.json';

const anchors = tl.anchors as [number, number][];
// original-video time -> final time
const f = (t: number) => {
  for (let i = 0; i < anchors.length - 1; i++) {
    const [a, fa] = anchors[i], [b, fb] = anchors[i + 1];
    if (t >= a && t <= b) return fa + ((t - a) * (fb - fa)) / (b - a);
  }
  return anchors[anchors.length - 1][1];
};

type Shot = {
  t0: number; t1: number; // original time window
  s: [number, number]; // zoom
  fx: [number, number]; fy: [number, number]; // zoom focus (0-1)
  r?: [number, number]; // roll in degrees
  ease?: 'out' | 'inout' | 'lin';
  shake?: number; // impact shake amplitude (px) at shot start
};

// Shot list, authored in original-video time so it follows the retime.
const shots: Shot[] = [
  {t0: 0.0, t1: 0.6, s: [1.0, 1.04], fx: [0.5, 0.5], fy: [0.8, 0.8], ease: 'inout'}, // empty room
  {t0: 0.6, t1: 3.4, s: [1.0, 1.12], fx: [0.5, 0.5], fy: [0.3, 0.3], ease: 'inout'}, // wide, slow push-in (intro + bulb)
  {t0: 3.4, t1: 6.0, s: [1.25, 1.4], fx: [0.5, 0.5], fy: [0.31, 0.31], ease: 'inout'}, // medium close, slow push
  {t0: 6.0, t1: 7.95, s: [1.0, 1.1], fx: [0.5, 0.5], fy: [0.4, 0.35], ease: 'inout'}, // back to wide for line 2
  {t0: 7.95, t1: 9.0, s: [1.3, 1.3], fx: [0.55, 0.55], fy: [0.4, 0.4], ease: 'lin'}, // "serious business" + flask
  {t0: 9.0, t1: 10.0, s: [1.3, 1.6], fx: [0.5, 0.5], fy: [0.31, 0.31], ease: 'inout'}, // slow push on glasses
];

const easeFns: Record<string, (x: number) => number> = {
  out: Easing.out(Easing.cubic),
  inout: Easing.inOut(Easing.cubic),
  in: Easing.in(Easing.cubic),
  lin: (x) => x,
};
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

export const Cozy = () => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  let shot = shots[shots.length - 1];
  for (const sh of shots) if (t >= f(sh.t0) - 1e-6 && t < f(sh.t1)) { shot = sh; break; }
  const a = f(shot.t0), b = f(shot.t1);
  const k = easeFns[shot.ease ?? 'lin'](Math.min(1, Math.max(0, (t - a) / (b - a))));
  const s = lerp(shot.s[0], shot.s[1], k);
  const fx = lerp(shot.fx[0], shot.fx[1], k) * 100;
  const fy = lerp(shot.fy[0], shot.fy[1], k) * 100;
  const r = shot.r ? lerp(shot.r[0], shot.r[1], k) : 0;
  const sx = 0, sy = 0, hx = 0, hy = 0;
  return (
    <AbsoluteFill style={{backgroundColor: '#000', overflow: 'hidden'}}>
      <AbsoluteFill
        style={{
          transformOrigin: `${fx}% ${fy}%`,
          transform: `translate(${sx + hx}px, ${sy + hy}px) scale(${s}) rotate(${r}deg)`,
        }}
      >
        <OffthreadVideo src={staticFile('retimed.mp4')} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
      </AbsoluteFill>
      <Audio src={staticFile('mix.wav')} />
    </AbsoluteFill>
  );
};
