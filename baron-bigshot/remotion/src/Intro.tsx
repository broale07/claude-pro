import {delayRender, continueRender, AbsoluteFill, Audio, Img, staticFile, useCurrentFrame, interpolate, Easing, spring, random} from 'remotion';
import env from './env.json';

const fontFamily = 'PermMarker';
const face = new FontFace(fontFamily, `url(${staticFile('PermanentMarker.woff2')})`);
const fontHandle = delayRender('font');
face.load().then((ff) => { document.fonts.add(ff); continueRender(fontHandle); }).catch((err) => { console.error(err); continueRender(fontHandle); });
const FPS = 30;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const eo = Easing.out(Easing.cubic);
const eio = Easing.inOut(Easing.cubic);
// VO word times on the final timeline (seconds)
const T = {behold: 0.27, baron: 1.95, bigshot: 2.46, most: 3.6, drawn: 5.15, everyone: 6.16, doodles: 7.47, bow: 9.22};

const Dust = ({t0, x, y, n = 16, spread = 260}: {t0: number; x: number; y: number; n?: number; spread?: number}) => {
  const f = useCurrentFrame();
  const t = f / FPS - t0;
  if (t < 0 || t > 1.4) return null;
  return (
    <>
      {Array.from({length: n}).map((_, i) => {
        const a = random(`a${t0}${i}`) * Math.PI - Math.PI; // upper half-ish
        const sp = 0.4 + random(`s${t0}${i}`) * 0.9;
        const px = x + Math.cos(a) * spread * sp * eo(t / 1.4);
        const py = y + Math.sin(a) * spread * 0.6 * sp * eo(t / 1.4) - 30 * t;
        const r = 14 + random(`r${t0}${i}`) * 34;
        return (
          <div key={i} style={{position: 'absolute', left: px - r, top: py - r, width: r * 2, height: r * 2, borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(245,245,235,0.75), rgba(245,245,235,0))', opacity: interpolate(t, [0, 0.15, 1.4], [0, 0.9, 0]), transform: `scale(${1 + t})`}} />
        );
      })}
    </>
  );
};

const Specks = () => {
  const f = useCurrentFrame();
  return (
    <>
      {Array.from({length: 26}).map((_, i) => {
        const x = random(`x${i}`) * 1920;
        const y = (random(`y${i}`) * 1200 - f * (0.25 + random(`v${i}`) * 0.4) + 1200) % 1200 - 60;
        return <div key={i} style={{position: 'absolute', left: x + Math.sin(f / 40 + i) * 12, top: y, width: 4, height: 4, borderRadius: '50%', background: 'rgba(255,255,255,0.35)'}} />;
      })}
    </>
  );
};

const Doodles = ({t}: {t: number}) => {
  // chalk doodles that draw on at "doodles" and squash on "Bow. Down."
  const draw = (a: number, b: number) => interpolate(t, [a, b], [1, 0], clamp);
  const squash = interpolate(t, [T.bow, T.bow + 0.25, T.bow + 0.6], [1, 0.45, 0.5], {...clamp, easing: Easing.out(Easing.back(2))});
  const common = {fill: 'none', stroke: '#f3f0e6', strokeWidth: 7, strokeLinecap: 'round', strokeLinejoin: 'round', pathLength: 1, strokeDasharray: 1} as const;
  return (
    <svg viewBox="0 0 600 260" style={{position: 'absolute', left: 1230, top: 780, width: 600, height: 260, overflow: 'visible'}}>
      <g style={{transformOrigin: '300px 250px', transform: `scaleY(${squash}) scaleX(${1 + (1 - squash) * 0.25})`}}>
        {/* stick figure */}
        <circle cx="120" cy="70" r="28" {...common} strokeDashoffset={draw(7.0, 7.3)} />
        <path d="M120 98 L120 175 M120 120 L82 150 M120 120 L158 150 M120 175 L92 235 M120 175 L150 235" {...common} strokeDashoffset={draw(7.25, 7.6)} />
        {/* sun squiggle */}
        <circle cx="300" cy="80" r="26" {...common} strokeDashoffset={draw(7.2, 7.45)} />
        <path d="M300 32 L300 18 M300 128 L300 142 M252 80 L238 80 M348 80 L362 80 M266 46 L256 36 M334 114 L344 124" {...common} strokeDashoffset={draw(7.4, 7.65)} />
        {/* blobby cat */}
        <path d="M430 230 C410 180 440 150 470 160 C500 170 510 210 500 230 Z M440 160 L436 128 L458 148 M478 160 L492 130 L494 162" {...common} strokeDashoffset={draw(7.35, 7.8)} />
        <path d="M60 245 L540 245" {...common} strokeWidth={5} strokeDashoffset={draw(7.1, 7.5)} />
      </g>
    </svg>
  );
};

export const Intro = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const e = (env as number[])[Math.min(f, 299)] ?? 0;

  // ---- character pose keyed to the VO ----
  const pop = (t0: number, d = 0.35) => interpolate(t, [t0, t0 + 0.08, t0 + d], [0, 1, 0], {...clamp, easing: eo});
  const behold = pop(T.behold, 0.7);
  const baron = pop(T.baron, 0.8);
  const dismiss = interpolate(t, [T.everyone - 0.1, T.everyone + 0.3, 8.9, 9.15], [0, 1, 1, 0], {...clamp, easing: eio});
  const bow = interpolate(t, [T.bow, T.bow + 0.12, T.bow + 0.9], [0, 1, 0.35], {...clamp, easing: eo});
  const shake = t > T.bow && t < T.bow + 0.4 ? Math.sin((t - T.bow) * 110) * 10 * (1 - (t - T.bow) / 0.4) : 0;
  const rot = -1.6 * behold + 1.0 * baron + 2.4 * dismiss - 0.8 * bow + Math.sin(t * 2.2) * 0.35;
  const sc = 1 + 0.045 * behold + 0.03 * baron - 0.025 * dismiss + 0.05 * bow + 0.016 * e;
  const sy = 1 + 0.02 * e;
  const ty = -8 * e + 4 * dismiss;

  // ---- camera: gentle dolly only ----
  const cam = interpolate(t, [0, 6, 9.1, 10], [1.0, 1.03, 1.04, 1.06], {...clamp, easing: Easing.linear});
  const camX = interpolate(t, [0, 10], [10, -30], clamp);

  // ---- boil filter seed (chalk line wobble) ----
  const seed = Math.floor(f / 3) % 5;

  // ---- title ----
  const titleReveal = interpolate(t, [2.45, 3.7], [100, 0], {...clamp, easing: eio});
  const titleOut = interpolate(t, [9.55, 10], [0, 1], clamp);
  const underline = interpolate(t, [3.55, 4.0], [1, 0], clamp);
  const fadeIn = interpolate(t, [0, 0.4], [0, 1], clamp);
  const fadeOut = interpolate(t, [9.7, 10], [1, 0], clamp);

  return (
    <AbsoluteFill style={{background: '#0d1a14'}}>
      <svg width="0" height="0" style={{position: 'absolute'}}>
        <defs>
          <filter id="boil" x="-5%" y="-5%" width="110%" height="110%">
            <feTurbulence type="fractalNoise" baseFrequency="0.011" numOctaves="2" seed={seed} result="n" />
            <feDisplacementMap in="SourceGraphic" in2="n" scale="7" xChannelSelector="R" yChannelSelector="G" />
          </filter>
          <filter id="chalk" x="-5%" y="-5%" width="110%" height="110%">
            <feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves="3" seed={seed} result="n" />
            <feDisplacementMap in="SourceGraphic" in2="n" scale="4" xChannelSelector="R" yChannelSelector="G" result="d" />
            <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="1" seed="3" result="g" />
            <feColorMatrix in="g" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 -1.6 1.9" result="grain" />
            <feComposite in="d" in2="grain" operator="in" />
          </filter>
        </defs>
      </svg>
      <AbsoluteFill style={{opacity: fadeIn * fadeOut}}>
        <AbsoluteFill style={{transform: `translateX(${camX + shake}px) scale(${cam})`, transformOrigin: '45% 40%'}}>
          {/* board + character with line boil; character group pivots at his feet */}
          <AbsoluteFill style={{filter: 'url(#boil)'}}>
            <AbsoluteFill style={{transformOrigin: '45% 96%', transform: `translateY(${ty}px) rotate(${rot}deg) scale(${sc / (1 + 0.0 * sy)}, ${sc * sy})`}}>
              <Img src={staticFile('baron.png')} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
            </AbsoluteFill>
          </AbsoluteFill>
          <Doodles t={t} />
          {/* title */}
          <div style={{position: 'absolute', left: 1230, top: 170, width: 660, transform: 'rotate(-4deg)', clipPath: `inset(0 ${titleReveal}% 0 0)`, opacity: 1 - titleOut, filter: 'url(#chalk)'}}>
            <div style={{fontFamily, fontSize: 130, lineHeight: 1.0, whiteSpace: 'nowrap', color: '#fbf8ee', letterSpacing: 2, textShadow: '0 0 6px rgba(255,255,255,0.35)'}}>BARON</div>
            <div style={{fontFamily, fontSize: 130, lineHeight: 1.0, whiteSpace: 'nowrap', color: '#ffd84a', letterSpacing: 2}}>BIGSHOT</div>
            <svg viewBox="0 0 640 30" style={{width: 640, height: 30, marginTop: 6}}>
              <path d="M6 18 C120 4 240 28 360 12 C470 0 560 20 634 10" fill="none" stroke="#ff6b5e" strokeWidth="9" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={underline} />
            </svg>
          </div>
          <Dust t0={T.behold} x={880} y={1075} />
          <Dust t0={T.bow} x={880} y={1075} n={22} spread={420} />
          <Specks />
        </AbsoluteFill>
      </AbsoluteFill>
      <Audio src={staticFile('mix.wav')} />
    </AbsoluteFill>
  );
};
