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
  {t0: 0.0, t1: 0.6, s: [1.0, 1.12], fx: [0.5, 0.5], fy: [0.85, 0.85], ease: 'inout'}, // empty room, creep toward hair
  {t0: 0.6, t1: 1.45, s: [1.0, 1.0], fx: [0.5, 0.5], fy: [0.5, 0.5], shake: 14},       // poof: wide, shows smoke + body
  {t0: 1.45, t1: 2.12, s: [1.0, 1.28], fx: [0.5, 0.5], fy: [0.31, 0.31], ease: 'inout'},// "Well, well" push-in
  {t0: 2.12, t1: 3.0, s: [1.5, 1.62], fx: [0.5, 0.5], fy: [0.3, 0.3], r: [-3, -3], ease: 'lin', shake: 18}, // "Dr. Cozy here" punch + dutch
  {t0: 3.0, t1: 3.38, s: [1.2, 1.12], fx: [0.5, 0.5], fy: [0.2, 0.2], r: [0, 0], ease: 'out'}, // light bulb reveal (tilt up)
  {t0: 3.38, t1: 4.6, s: [1.25, 1.25], fx: [0.36, 0.62], fy: [0.32, 0.32], r: [2, -2], ease: 'inout'}, // "scientist, explorer" slow pan w/ roll
  {t0: 4.6, t1: 5.1, s: [1.2, 1.5], fx: [0.5, 0.5], fy: [0.32, 0.32], r: [0, 0], ease: 'in' as any},
  {t0: 5.1, t1: 6.2, s: [1.85, 1.95], fx: [0.5, 0.5], fy: [0.31, 0.31], r: [0, 0], ease: 'lin', shake: 22}, // "question asker" crash zoom on glasses
  {t0: 6.2, t1: 7.1, s: [1.0, 1.15], fx: [0.5, 0.5], fy: [0.62, 0.5], ease: 'out', shake: 8}, // line 2: back to wide, low angle
  {t0: 7.1, t1: 7.95, s: [1.15, 1.4], fx: [0.5, 0.5], fy: [0.33, 0.33], r: [2.5, 2.5], ease: 'inout'}, // "curiosity is" dutch push
  {t0: 7.95, t1: 8.3, s: [1.65, 1.75], fx: [0.5, 0.5], fy: [0.31, 0.31], r: [-3, -3], ease: 'lin', shake: 20}, // "serious" punch
  {t0: 8.3, t1: 9.0, s: [1.3, 1.22], fx: [0.5, 0.68], fy: [0.4, 0.55], r: [0, 0], ease: 'out', shake: 10}, // whip to the bubbling flask
  {t0: 9.0, t1: 10.0, s: [1.5, 2.05], fx: [0.5, 0.55], fy: [0.32, 0.3], r: [0, 0], ease: 'inout', shake: 12}, // "mostly" snap zoom on glasses + hand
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
  // impact shake: decays over ~0.35s after the shot starts
  const dt = t - a;
  let sx = 0, sy = 0;
  if (shot.shake && dt < 0.35 && s > 1.05) {
    const amp = shot.shake * Math.pow(1 - dt / 0.35, 2);
    sx = Math.sin(dt * 90) * amp;
    sy = Math.cos(dt * 70) * amp * 0.7;
  }
  // subtle handheld breathing so static holds still feel like a camera
  const hx = Math.sin(t * 2.1) * 3 * (s > 1.05 ? 1 : 0);
  const hy = Math.cos(t * 1.7) * 3 * (s > 1.05 ? 1 : 0);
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
