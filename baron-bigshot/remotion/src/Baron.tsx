import React from 'react';
import {Easing} from 'remotion';

type KF = [number, number][];
const ease = Easing.inOut(Easing.cubic);
export const kf = (t: number, pts: KF) => {
  if (t <= pts[0][0]) return pts[0][1];
  for (let i = 0; i < pts.length - 1; i++) {
    const [t0, v0] = pts[i], [t1, v1] = pts[i + 1];
    if (t >= t0 && t <= t1) return v0 + (v1 - v0) * ease((t - t0) / (t1 - t0));
  }
  return pts[pts.length - 1][1];
};

// arm keyframes (final-timeline seconds). a1 = shoulder, a2 = elbow. Positive = clockwise.
const L1: KF = [[0, 18], [0.27, 20], [0.5, 118], [1.4, 118], [1.9, 25], [3.5, 22], [3.9, 140], [5.3, 140], [5.8, 25], [9.1, 28], [9.3, 60], [10, 60]];
const L2: KF = [[0, -20], [0.5, -8], [1.4, -8], [1.9, -25], [3.5, -25], [3.9, -30], [5.3, -30], [5.8, -25], [9.1, -25], [9.3, -60], [10, -60]];
const R1: KF = [[0, -12], [0.27, -12], [0.5, -118], [1.4, -118], [1.9, -12], [2.0, 10], [2.6, 12], [5.8, 12], [6.1, -20], [9.1, -20], [9.22, -28], [10, -28]];
const R2: KF = [[0, 15], [0.5, 8], [1.4, 8], [1.9, 15], [2.0, 115], [2.6, 125], [5.8, 125], [6.1, -35], [9.1, -35], [9.22, -8], [10, -8]];

const W = '#f6f3e8';
const stroke = {stroke: W, strokeWidth: 7, strokeLinecap: 'round', strokeLinejoin: 'round'} as const;

const Arm = ({side, a1, a2}: {side: 'L' | 'R'; a1: number; a2: number}) => {
  const sx = side === 'L' ? 295 : 505;
  return (
    <g transform={`translate(${sx} 430) rotate(${a1})`}>
      <path d="M-24 0 C-30 40 -26 80 -22 108 L22 108 C26 80 30 40 24 0 Z" fill="#f2eee0" fillOpacity="0.92" {...stroke} />
      <path d="M-24 0 L24 0" {...stroke} strokeWidth={5} />
      <g transform={`translate(0 104) rotate(${a2})`}>
        <path d="M-21 0 C-24 30 -22 70 -18 92 L18 92 C22 70 24 30 21 0 Z" fill="#f2eee0" fillOpacity="0.92" {...stroke} />
        <path d="M-22 78 L22 78" {...stroke} strokeWidth={5} />
        <circle cx="0" cy="112" r="26" fill="#ffffff" fillOpacity="0.95" {...stroke} />
        <path d="M-10 108 C-4 118 6 118 10 108" fill="none" {...stroke} strokeWidth={4} />
      </g>
    </g>
  );
};

export const Baron = ({t, e, blink, brow, headRot, headY}: {t: number; e: number; blink: number; brow: number; headRot: number; headY: number}) => {
  const arm = (side: 'L' | 'R') => {
    const wave = side === 'R' && t > 6.16 && t < 7.9 ? Math.sin((t - 6.16) * 9) * 16 * Math.min(1, (t - 6.16) / 0.3) : 0;
    const a1 = side === 'L' ? kf(t, L1) : kf(t, R1) + wave;
    const a2 = side === 'L' ? kf(t, L2) : kf(t, R2) + wave * 0.6;
    return <Arm side={side} a1={a1 + e * 3} a2={a2} />;
  };
  const sway = Math.sin(t * 2.4) * 3;
  const breathe = 1 + Math.sin(t * 3) * 0.008;
  const jaw = e * 16;
  const mouthOpen = 0.25 + e * 1.6;
  return (
    <g>
      {/* cape (back) sways */}
      <g style={{transformOrigin: '400px 400px'}} transform={`skewX(${sway * 0.5})`}>
        <path d="M262 400 C185 560 165 770 215 925 L585 925 C635 770 615 560 538 400 Z" fill="#c9473f" fillOpacity="0.9" {...stroke} />
        <path d="M290 480 C270 640 270 780 285 910 M510 480 C530 640 530 780 515 910" fill="none" {...stroke} strokeWidth={4} opacity={0.7} />
      </g>
      {/* legs + shoes */}
      <path d="M335 735 L335 925 L392 925 L392 735 Z M408 735 L408 925 L465 925 L465 735 Z" fill="#4a8fd0" fillOpacity="0.92" {...stroke} />
      <path d="M318 925 C316 960 336 972 376 972 L404 972 C406 944 396 925 392 925 Z M482 925 C484 960 464 972 424 972 L396 972 C394 944 404 925 408 925 Z" fill="#d9c9a8" fillOpacity="0.95" {...stroke} />
      {/* torso */}
      <g style={{transformOrigin: '400px 740px'}} transform={`scale(1 ${breathe})`}>
        <ellipse cx="400" cy="585" rx="152" ry="172" fill="#e9d27a" fillOpacity="0.93" {...stroke} />
        <path d="M400 430 L400 745" fill="none" {...stroke} strokeWidth={4} />
        {[500, 570, 640].map((y) => <circle key={y} cx="400" cy={y} r="9" fill="#f6f3e8" />)}
        <path d="M340 440 L400 520 L460 440" fill="#fbf9f0" fillOpacity="0.95" {...stroke} />
        {/* collar of the cape */}
        <path d="M268 415 C265 340 300 330 330 410 M532 415 C535 340 500 330 470 410" fill="#c9473f" fillOpacity="0.95" {...stroke} />
        {/* bow tie */}
        <path d="M400 452 L362 432 L362 472 Z M400 452 L438 432 L438 472 Z" fill="#c9473f" {...stroke} strokeWidth={5} />
        {/* watch chain */}
        <path d="M455 560 C470 610 440 650 410 640" fill="none" stroke="#e6c34a" strokeWidth={5} strokeLinecap="round" />
      </g>
      {arm('L')}
      {arm('R')}
      {/* head group pivots at the neck */}
      <g transform={`translate(0 ${headY}) rotate(${headRot} 400 410)`}>
        {/* ears */}
        <ellipse cx="297" cy="285" rx="20" ry="30" fill="#f0b9a0" fillOpacity="0.95" {...stroke} />
        <ellipse cx="503" cy="285" rx="20" ry="30" fill="#f0b9a0" fillOpacity="0.95" {...stroke} />
        {/* face */}
        <ellipse cx="400" cy="280" rx="108" ry="122" fill="#f0b9a0" fillOpacity="0.95" {...stroke} />
        {/* lower jaw/chin moves with speech */}
        <g transform={`translate(0 ${jaw})`}>
          <path d="M335 355 C340 410 460 410 470 355 Z" fill="#f0b9a0" fillOpacity="0.95" {...stroke} />
          <ellipse cx="402" cy="368" rx="34" ry={Math.max(3, 10 * mouthOpen)} fill="#5a1d24" stroke={W} strokeWidth={5} />
          <path d={`M382 ${368 + 6 * mouthOpen} C395 ${368 + 14 * mouthOpen} 410 ${368 + 14 * mouthOpen} 424 ${368 + 6 * mouthOpen}`} fill="#e07a7a" stroke="none" opacity={mouthOpen > 0.6 ? 0.9 : 0} />
        </g>
        {/* brows (angled, sneering) */}
        <g transform={`translate(0 ${-brow * 12})`}>
          <path d="M320 232 C340 218 368 222 384 240" fill="none" {...stroke} strokeWidth={11} />
          <path d="M420 240 C436 222 466 218 486 232" fill="none" {...stroke} strokeWidth={11} />
        </g>
        {/* eyes: half-lidded */}
        <g>
          <ellipse cx="352" cy="262" rx="26" ry={Math.max(2, 15 * (1 - blink))} fill="#fbf9f0" {...stroke} strokeWidth={5} />
          <ellipse cx="452" cy="262" rx="26" ry={Math.max(2, 15 * (1 - blink))} fill="#fbf9f0" {...stroke} strokeWidth={5} />
          <circle cx="360" cy="268" r={blink > 0.5 ? 0 : 7} fill="#222" />
          <circle cx="460" cy="268" r={blink > 0.5 ? 0 : 7} fill="#222" />
          <path d="M324 252 C340 244 366 244 380 254 M424 254 C440 244 466 244 480 252" fill="none" {...stroke} strokeWidth={9} />
        </g>
        {/* monocle + chain */}
        <circle cx="452" cy="264" r="38" fill="#fff" fillOpacity="0.12" stroke="#e6c34a" strokeWidth={7} />
        <path d="M486 292 C510 340 520 400 480 470" fill="none" stroke="#e6c34a" strokeWidth={4} />
        {/* big pointy nose */}
        <path d="M392 262 C440 275 520 305 532 340 C540 368 488 372 450 346 C425 330 404 306 392 288 Z" fill="#e89f86" fillOpacity="0.98" {...stroke} />
        <path d="M470 352 C486 358 506 356 516 346" fill="none" {...stroke} strokeWidth={4} />
        {/* handlebar mustache */}
        <g transform={`translate(0 ${jaw * 0.25})`}>
          <path d="M402 336 C370 322 322 330 304 356 C292 376 310 394 326 384 C338 376 330 362 342 360 C366 358 390 366 402 358 Z" fill="#f4f1e6" {...stroke} />
          <path d="M402 336 C436 322 482 332 498 358 C508 378 490 394 474 384 C462 376 470 362 458 360 C436 358 414 366 402 358 Z" fill="#f4f1e6" {...stroke} />
        </g>
        {/* top hat, tilted */}
        <g transform="rotate(-9 400 170)">
          <path d="M310 175 L322 44 L478 44 L490 175 Z" fill="#d9d9cf" fillOpacity="0.95" {...stroke} />
          <ellipse cx="400" cy="175" rx="140" ry="26" fill="#d9d9cf" fillOpacity="0.95" {...stroke} />
          <path d="M313 150 C360 168 440 168 487 150 L490 175 C440 192 360 192 310 175 Z" fill="#c9473f" {...stroke} strokeWidth={5} />
          <ellipse cx="400" cy="44" rx="78" ry="12" fill="#bdbdb2" {...stroke} strokeWidth={5} />
        </g>
      </g>
    </g>
  );
};
