import React from 'react';
import {Img, staticFile} from 'remotion';
import {clamp01, easeInOutCubic, easeOutBack, lerp, rand} from '../../kit/anim';
import {Dot, DotSprite, Swap} from '../../kit/Dot';
import {Label} from '../../kit/Label';
import {WorldSvg} from '../../kit/effects/WorldSvg';
import {fontFamily} from '../../kit/font';
import {useBleedBox} from '../../kit/Stage';
import {SECTIONS, WORDS} from './timeline';
import {S} from './sprites';

// Building blocks for "Something is walking inside you". Every scene is drawn on the kit Stage (1080x1080 safe
// square; backgrounds cover the bleed box so 16:9 and 9:16 framings are both filled). Keep the focal action above
// y ~860 so the 16:9 captions never cover it. The walkers (kinesin, dynein), tracks, cells and props are drawn in
// code in the house style (thick even black outlines, flat colours) so their feet can really step.
export const INK = '#15151C';
export const GOLD = '#F2C14E';
export const RED = '#E8483F';
export const BLUE = '#5AA9E6';
export const NAVY = '#2B3A8C';
export const CYTO = '#FBE5DA'; // inside a cell
export const PAPER = '#F6EBD6';
export const KIN = '#3FB8AF'; // kinesin heads
export const KIN_DARK = '#2A8A83';
export const DYN = '#9C6ADE'; // dynein
export const DYN_DARK = '#6E45AD';
export const TUB_A = '#DDF2CF'; // tubulin, light half of a piece
export const TUB_B = '#7DC47B'; // tubulin, dark half
export const VES = '#BFE6F7';
export const RNA = '#F08DB0';

// ------------------------------------------------------------------------------------------------ cues
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9']/g, '');
const TOK = WORDS.map((w) => ({...w, k: norm(w.w)}));
/** Start time of the nth occurrence of `phrase` inside section n (1-based). Throws if the voice never says it. */
export const cue = (n: number, phrase: string, nth = 1) => {
  const sec = SECTIONS[n - 1];
  const want = phrase.split(/\s+/).map(norm).filter(Boolean);
  let seen = 0;
  for (let i = 0; i < TOK.length; i++) {
    if (TOK[i].s < sec.at - 0.05 || TOK[i].s > sec.at + sec.dur + 0.05) continue;
    if (want.every((x, j) => TOK[i + j] && TOK[i + j].k === x) && ++seen === nth) return TOK[i].s;
  }
  throw new Error(`cue not found in section ${n}: "${phrase}"`);
};
/** End time of the last word of `phrase`. */
export const cueEnd = (n: number, phrase: string, nth = 1) => {
  const s = cue(n, phrase, nth);
  const i = TOK.findIndex((w) => w.s === s);
  const len = phrase.split(/\s+/).map(norm).filter(Boolean).length;
  return TOK[i + len - 1].e;
};
export const secStart = (n: number) => SECTIONS[n - 1].at;
export const secEnd = (n: number) => SECTIONS[n - 1].at + SECTIONS[n - 1].dur;

// ------------------------------------------------------------------------------------------------ sprites
type CSprite = {src: string; w: number; h: number; centre: readonly number[]};
/** A cut-out centred at (x, y), `w` wide; rot in degrees; pop scales about the centre. */
export const Cutout: React.FC<{sp: CSprite; x: number; y: number; w: number; rot?: number; flip?: boolean; pop?: number; sy?: number}> = ({
  sp, x, y, w, rot = 0, flip = false, pop = 1, sy = 1,
}) => {
  if (pop <= 0.01) return null;
  const s = w / sp.w;
  return (
    <div style={{position: 'absolute', left: x, top: y, transformOrigin: '0 0', transform: `rotate(${rot}deg) scale(${(flip ? -1 : 1) * pop}, ${pop * sy})`}}>
      <Img src={staticFile(sp.src)} style={{position: 'absolute', left: -sp.centre[0] * s, top: -sp.centre[1] * s, width: sp.w * s, height: sp.h * s}} />
    </div>
  );
};

const dots = S as unknown as Record<string, DotSprite>;
/** Dot standing (kit rig: pose swaps, breathing), feet at (x, y) in stage px. */
export const DotRig: React.FC<{t: number; swaps: readonly Swap[]; x: number; y: number; headR?: number; bounces?: number[]; shadow?: boolean; breathe?: boolean}> = ({
  t, swaps, x, y, headR = 62, bounces = [], shadow = true, breathe = true,
}) => <Dot t={t} sprites={dots} swaps={swaps} feet={{x, y}} headR={headR} bounces={bounces} shadow={shadow} breathe={breathe} />;

/** Where a point of a Dot pose (sprite px) lands on stage when the rig stands at (x, y) with head radius headR. */
export const dotPoint = (pose: string, px: number, py: number, x: number, y: number, headR: number) => {
  const sp = dots[pose];
  const s = headR / sp.head[2];
  return {x: x + (px - sp.feet[0]) * s, y: y + (py - sp.feet[1]) * s};
};

/** A chunky outlined label (kit Label). */
export const Tag: React.FC<{t: number; t0: number; t1?: number; x: number; y: number; size?: number; color?: string; children: React.ReactNode}> = ({
  t, t0, t1, x, y, size = 56, color = '#FFFFFF', children,
}) => (
  <Label t={t} t0={t0} t1={t1} x={x} y={y} size={size} color={color}>
    {children}
  </Label>
);

/** Plain text in the caption font (no outline), centred on (x, y). */
export const Txt: React.FC<{x: number; y: number; size: number; color?: string; children: React.ReactNode}> = ({x, y, size, color = INK, children}) => (
  <div style={{position: 'absolute', left: x - 500, top: y - size * 0.6, width: 1000, textAlign: 'center', fontFamily, fontSize: size, lineHeight: 1.1, color, whiteSpace: 'nowrap'}}>{children}</div>
);

export const pop = (t: number, t0: number, k = 2.2) => easeOutBack(clamp01((t - t0) / 0.3), k);
/** pop in at t0, shrink out over 0.2 s ending at t1 */
export const popOut = (t: number, t0: number, t1: number) => pop(t, t0) * (1 - clamp01((t - (t1 - 0.2)) / 0.2));

// ------------------------------------------------------------------------------------------------ camera helpers
/** Draws children so that world point (fx, fy) lands on stage point (cx, cy), scaled by k. */
export const Zoom: React.FC<{fx: number; fy: number; k: number; cx?: number; cy?: number; children: React.ReactNode}> = ({fx, fy, k, cx = 540, cy = 540, children}) => (
  <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1080, transformOrigin: '0 0', transform: `translate(${cx}px, ${cy}px) scale(${k}) translate(${-fx}px, ${-fy}px)`}}>
    {children}
  </div>
);

/** Log-space zoom between two scales (feels even). */
export const zoomK = (u: number, k0: number, k1: number) => Math.exp(lerp(Math.log(k0), Math.log(k1), u));

/** A circular window that reveals its children; r grows to cover the frame. */
export const Iris: React.FC<{x: number; y: number; r: number; ring?: boolean; children: React.ReactNode}> = ({x, y, r, ring = true, children}) => {
  const B = useBleedBox();
  if (r <= 0.5) return null;
  return (
    <>
      <div style={{position: 'absolute', left: B[0], top: B[1], width: B[2] - B[0], height: B[3] - B[1], clipPath: `circle(${r}px at ${x - B[0]}px ${y - B[1]}px)`}}>
        <div style={{position: 'absolute', left: -B[0], top: -B[1], width: 1080, height: 1080}}>{children}</div>
      </div>
      {ring ? (
        <WorldSvg box={B}>
          <circle cx={x} cy={y} r={r} fill="none" stroke={INK} strokeWidth={10} />
        </WorldSvg>
      ) : null}
    </>
  );
};

// ------------------------------------------------------------------------------------------------ walking
/** Continuous step count from a list of step start times (each step takes `dur`). */
export const stepsN = (t: number, times: readonly number[], dur = 0.3) => times.reduce((n, ti) => n + clamp01((t - ti) / dur), 0);
/** Regular walking from t0: one step every `period` s, each swing `dur` s. Before t0: 0. */
export const walkN = (t: number, t0: number, period: number, dur = 0.3) => {
  if (t < t0) return 0;
  const full = Math.floor((t - t0) / period);
  return full + clamp01((t - t0 - full * period) / dur);
};
/** Step start times from t0 to t1, one every `period` s. */
export const stepTimes = (t0: number, t1: number, period: number) => {
  const out: number[] = [];
  for (let x = t0; x < t1; x += period) out.push(x);
  return out;
};

export type Gait = {ax: number; al: number; bx: number; bl: number; mid: number; bob: number; moving: 'a' | 'b'};
/**
 * Hand-over-hand gait for a continuous step count n: before step k the rear head sits on site k and the front head
 * on site k+1; step k swings the rear head over the front one to site k+2. Heads alternate (A moves on even steps).
 */
export const gait = (n: number, D: number): Gait => {
  const k = Math.floor(n);
  const u = easeInOutCubic(n - k);
  const lift = Math.sin(Math.PI * u) * D * 0.7;
  const moving = ((k % 2) + 2) % 2 === 0 ? 'a' : 'b';
  const mx = lerp(k, k + 2, u) * D;
  const still = (k + 1) * D;
  const ax = moving === 'a' ? mx : still;
  const bx = moving === 'b' ? mx : still;
  return {ax, al: moving === 'a' ? lift : 0, bx, bl: moving === 'b' ? lift : 0, mid: (ax + bx) / 2, bob: Math.sin(Math.PI * u) * 10, moving};
};
/**
 * The inchworm alternative: head B always leads. Even steps move B forward one site, odd steps shuffle A up behind
 * it, so the same head is in front for ever and every step is the same.
 */
export const inchGait = (n: number, D: number): Gait => {
  const k = Math.floor(n);
  const u = easeInOutCubic(n - k);
  const j = Math.floor(k / 2);
  const even = ((k % 2) + 2) % 2 === 0;
  const lift = Math.sin(Math.PI * u) * D * 0.25;
  const ax = (even ? j : lerp(j, j + 1, u)) * D;
  const bx = (even ? lerp(j + 1, j + 2, u) : j + 2) * D;
  return {ax, al: even ? 0 : lift, bx, bl: even ? lift : 0, mid: (ax + bx) / 2, bob: Math.sin(Math.PI * u) * 6, moving: even ? 'b' : 'a'};
};
export type GaitMode = 'walk' | 'inch';
const gaitOf = (mode: GaitMode, n: number, D: number) => (mode === 'inch' ? inchGait(n, D) : gait(n, D));

/**
 * Kinesin in the house style: two round heads ("feet") on the track, short necks up to a hinge, a long coiled
 * stalk leaning back, a little grabbing tail at the top. (x0, y) = site 0 on the track surface; walks to +x.
 * `cargo` draws whatever it carries at the tail point. colA/colB colour the two heads (to tell them apart).
 */
export const Kinesin: React.FC<{
  x0: number; y: number; n: number; D?: number; s?: number; colA?: string; colB?: string; dir?: 1 | -1;
  cargo?: (x: number, y: number) => React.ReactNode; strain?: number; glowA?: number; glowB?: number; lean?: number; mode?: GaitMode;
}> = ({x0, y, n, D = 80, s = 1, colA = KIN, colB = KIN, dir = 1, cargo, strain = 0, glowA = 0, glowB = 0, lean = 0, mode = 'walk'}) => {
  const g = gaitOf(mode, n, D / s);
  const tx = (x: number) => x0 + dir * x * s;
  const ax = tx(g.ax);
  const bx = tx(g.bx);
  const hy = (l: number) => y - 26 * s - l * s;
  const hingeX = (ax + bx) / 2;
  const hingeY = y - (118 - g.bob - strain * 14) * s;
  const back = -dir * (70 + strain * 40 - lean) * s;
  const topX = hingeX + back;
  const topY = y - (300 - strain * 30) * s;
  // coiled stalk: a gently waving line from the hinge to the top
  const N = 14;
  const pts = Array.from({length: N + 1}, (_, i) => {
    const u = i / N;
    const x = lerp(hingeX, topX, u) + Math.sin(u * Math.PI * 5) * 7 * s;
    const yy = lerp(hingeY, topY, u) - Math.sin(u * Math.PI) * 10 * s;
    return `${x.toFixed(1)},${yy.toFixed(1)}`;
  });
  const stalk = `M${pts.join(' L')}`;
  const head = (x: number, l: number, col: string, key: string, glow: number) => (
    <g key={key}>
      {glow > 0 ? <circle cx={x} cy={hy(l)} r={58 * s} fill={GOLD} opacity={0.45 * glow} /> : null}
      <ellipse cx={x} cy={hy(l)} rx={34 * s} ry={28 * s} fill={col} stroke={INK} strokeWidth={7 * s} />
      <ellipse cx={x - 10 * s} cy={hy(l) - 9 * s} rx={10 * s} ry={6 * s} fill="#FFFFFF" opacity={0.55} />
    </g>
  );
  const neck = (x: number, l: number, key: string) => (
    <g key={key}>
      <path d={`M${x},${hy(l) - 22 * s} Q${(x + hingeX) / 2},${(hy(l) + hingeY) / 2 - 8 * s} ${hingeX},${hingeY}`} stroke={INK} strokeWidth={15 * s} fill="none" strokeLinecap="round" />
      <path d={`M${x},${hy(l) - 22 * s} Q${(x + hingeX) / 2},${(hy(l) + hingeY) / 2 - 8 * s} ${hingeX},${hingeY}`} stroke={KIN_DARK} strokeWidth={6 * s} fill="none" strokeLinecap="round" />
    </g>
  );
  // the moving head is drawn in front of the standing one
  const aFirst = g.moving === 'b';
  const A = [neck(ax, g.al, 'na'), head(ax, g.al, colA, 'ha', glowA)];
  const B = [neck(bx, g.bl, 'nb'), head(bx, g.bl, colB, 'hb', glowB)];
  return (
    <g>
      <path d={stalk} stroke={INK} strokeWidth={17 * s} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d={stalk} stroke={KIN_DARK} strokeWidth={7 * s} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      {/* tail: two little grabbing fingers */}
      {[-1, 1].map((k) => (
        <g key={k}>
          <path d={`M${topX},${topY} q${k * 16 * s},${-10 * s} ${k * 20 * s},${-30 * s}`} stroke={INK} strokeWidth={14 * s} fill="none" strokeLinecap="round" />
          <path d={`M${topX},${topY} q${k * 16 * s},${-10 * s} ${k * 20 * s},${-30 * s}`} stroke={KIN} strokeWidth={6 * s} fill="none" strokeLinecap="round" />
        </g>
      ))}
      <circle cx={hingeX} cy={hingeY} r={11 * s} fill={KIN_DARK} stroke={INK} strokeWidth={6 * s} />
      {aFirst ? [...A, ...B] : [...B, ...A]}
      {cargo ? cargo(topX, topY - 30 * s) : null}
    </g>
  );
};
/** Where kinesin's tail (the cargo grip) is for a given step count (matches Kinesin). */
export const kinTail = (x0: number, y: number, n: number, D = 80, s = 1, dir: 1 | -1 = 1, strain = 0, lean = 0, mode: GaitMode = 'walk') => {
  const g = gaitOf(mode, n, D / s);
  const mid = x0 + dir * g.mid * s;
  return {x: mid - dir * (70 + strain * 40 - lean) * s, y: y - (300 - strain * 30) * s - 30 * s};
};

/**
 * Dynein: bigger, purple, two ring-shaped heads held up high on thin stalks with tiny feet on the track, walking
 * to -x (toward the minus end). (x0, y) = site 0 on the track surface.
 */
export const Dynein: React.FC<{x0: number; y: number; n: number; D?: number; s?: number; cargo?: (x: number, y: number) => React.ReactNode}> = ({
  x0, y, n, D = 80, s = 1.25, cargo,
}) => {
  const g = gait(n, D / s);
  const tx = (x: number) => x0 - x * s;
  const fa = {x: tx(g.ax), y: y - 12 * s - g.al * s};
  const fb = {x: tx(g.bx), y: y - 12 * s - g.bl * s};
  const ringH = 190 - g.bob * 0.6;
  const ra = {x: fa.x + 26 * s, y: y - ringH * s};
  const rb = {x: fb.x + 26 * s, y: y - ringH * s - 8 * s};
  const hub = {x: (ra.x + rb.x) / 2 + 40 * s, y: y - 300 * s};
  const top = {x: hub.x + 30 * s, y: y - 370 * s};
  const leg = (f: {x: number; y: number}, r: {x: number; y: number}, key: string) => (
    <g key={key}>
      <line x1={f.x} y1={f.y} x2={r.x} y2={r.y} stroke={INK} strokeWidth={10 * s} strokeLinecap="round" />
      <line x1={f.x} y1={f.y} x2={r.x} y2={r.y} stroke={DYN_DARK} strokeWidth={4 * s} strokeLinecap="round" />
      <ellipse cx={f.x} cy={f.y} rx={15 * s} ry={11 * s} fill={DYN} stroke={INK} strokeWidth={5 * s} />
    </g>
  );
  const ring = (r: {x: number; y: number}, key: string) => (
    <g key={key}>
      <path d={`M${r.x},${r.y} Q${(r.x + hub.x) / 2},${r.y - 50 * s} ${hub.x},${hub.y}`} stroke={INK} strokeWidth={16 * s} fill="none" strokeLinecap="round" />
      <path d={`M${r.x},${r.y} Q${(r.x + hub.x) / 2},${r.y - 50 * s} ${hub.x},${hub.y}`} stroke={DYN_DARK} strokeWidth={7 * s} fill="none" strokeLinecap="round" />
      <circle cx={r.x} cy={r.y} r={50 * s} fill={DYN} stroke={INK} strokeWidth={7 * s} />
      {Array.from({length: 6}, (_, i) => {
        const a = (i / 6) * Math.PI * 2 + 0.3;
        return <line key={i} x1={r.x + Math.cos(a) * 20 * s} y1={r.y + Math.sin(a) * 20 * s} x2={r.x + Math.cos(a) * 50 * s} y2={r.y + Math.sin(a) * 50 * s} stroke={INK} strokeWidth={4 * s} />;
      })}
      <circle cx={r.x} cy={r.y} r={20 * s} fill="#D9C4F5" stroke={INK} strokeWidth={6 * s} />
    </g>
  );
  const moveA = g.moving === 'a';
  return (
    <g>
      <path d={`M${hub.x},${hub.y} L${top.x},${top.y}`} stroke={INK} strokeWidth={18 * s} strokeLinecap="round" />
      <path d={`M${hub.x},${hub.y} L${top.x},${top.y}`} stroke={DYN_DARK} strokeWidth={8 * s} strokeLinecap="round" />
      {moveA ? [leg(fb, rb, 'lb'), ring(rb, 'rb'), leg(fa, ra, 'la'), ring(ra, 'ra')] : [leg(fa, ra, 'la'), ring(ra, 'ra'), leg(fb, rb, 'lb'), ring(rb, 'rb')]}
      <circle cx={hub.x} cy={hub.y} r={13 * s} fill={DYN_DARK} stroke={INK} strokeWidth={6 * s} />
      {cargo ? cargo(top.x, top.y - 20 * s) : null}
    </g>
  );
};

/** Where dynein's cargo grip is (matches Dynein). */
export const dynTop = (x0: number, y: number, n: number, D = 80, s = 1.25) => {
  const g = gait(n, D / s);
  const fa = x0 - g.ax * s;
  const fb = x0 - g.bx * s;
  return {x: (fa + fb) / 2 + 26 * s + 40 * s + 30 * s, y: y - 370 * s - 20 * s};
};

/**
 * A microtubule seen from the side: a tube whose surface (y) is the walking line, built from pieces (one light and
 * one dark half each, D long) that all point the same way. `off` scrolls it; `arrows` marks each piece's direction.
 */
export const Track: React.FC<{x0: number; x1: number; y: number; D?: number; off?: number; h?: number; arrows?: number; hi?: number; exact?: boolean}> = ({
  x0, x1, y, D = 80, off = 0, h = 64, arrows = 0, hi = 0, exact = false,
}) => {
  const i0 = exact ? Math.ceil((x0 - off) / D) : Math.floor((x0 - off) / D) - 1;
  const i1 = exact ? Math.floor((x1 - off) / D) - 1 : Math.ceil((x1 - off) / D) + 1;
  const pieces = [];
  for (let i = i0; i <= i1; i++) {
    const x = off + i * D;
    pieces.push(
      <g key={i}>
        <rect x={x + 3} y={y + 6} width={D / 2 - 4} height={h - 12} rx={(D / 2 - 4) / 2.2} fill={TUB_A} stroke={INK} strokeWidth={4} />
        <rect x={x + D / 2 + 1} y={y + 6} width={D / 2 - 4} height={h - 12} rx={(D / 2 - 4) / 2.2} fill={TUB_B} stroke={INK} strokeWidth={4} />
        {arrows > 0 ? (
          <path d={`M${x + D * 0.3},${y + h * 0.3} L${x + D * 0.7},${y + h / 2} L${x + D * 0.3},${y + h * 0.7}`} fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" opacity={arrows} />
        ) : null}
      </g>,
    );
  }
  return (
    <g>
      <rect x={x0} y={y} width={x1 - x0} height={h} fill="#A9D79C" />
      {pieces}
      {hi > 0 ? <rect x={x0} y={y} width={x1 - x0} height={h} fill={GOLD} opacity={0.35 * hi} /> : null}
      <line x1={x0} y1={y} x2={x1} y2={y} stroke={INK} strokeWidth={8} />
      <line x1={x0} y1={y + h} x2={x1} y2={y + h} stroke={INK} strokeWidth={8} />
    </g>
  );
};

// ------------------------------------------------------------------------------------------------ backdrops
/** Inside a cell: warm pink, with soft blobs drifting past. */
export const Cyto: React.FC<{t: number; color?: string; drift?: number}> = ({t, color = CYTO, drift = 1}) => {
  const B = useBleedBox();
  const W = B[2] - B[0];
  const H = B[3] - B[1];
  return (
    <WorldSvg box={B}>
      <rect x={B[0]} y={B[1]} width={W} height={H} fill={color} />
      {Array.from({length: 16}, (_, i) => {
        const x = B[0] + ((rand(i + 1) * W + t * drift * (6 + 10 * rand(i + 4))) % W);
        const y = B[1] + rand(i + 7) * H + Math.sin(t * 0.5 + i) * 12;
        const r = 18 + 50 * rand(i + 9);
        return <circle key={i} cx={x} cy={y} r={r} fill="#F5CDBD" opacity={0.55} />;
      })}
      {Array.from({length: 26}, (_, i) => {
        const x = B[0] + ((rand(i + 31) * W - t * drift * (4 + 8 * rand(i + 2)) + W * 10) % W);
        const y = B[1] + rand(i + 17) * H;
        return <circle key={`d${i}`} cx={x} cy={y} r={5 + 5 * rand(i)} fill="#EDB8A6" opacity={0.7} />;
      })}
    </WorldSvg>
  );
};

export const Paper: React.FC<{color?: string}> = ({color = PAPER}) => {
  const B = useBleedBox();
  return (
    <WorldSvg box={B}>
      <rect x={B[0]} y={B[1]} width={B[2] - B[0]} height={B[3] - B[1]} fill={color} />
    </WorldSvg>
  );
};

/** A floor line for scenes where Dot stands. */
export const Floor: React.FC<{y: number; color?: string}> = ({y, color = '#EBD9BD'}) => {
  const B = useBleedBox();
  return (
    <WorldSvg box={B}>
      <rect x={B[0]} y={y} width={B[2] - B[0]} height={B[3] - y} fill={color} />
      <line x1={B[0]} y1={y} x2={B[2]} y2={y} stroke={INK} strokeWidth={7} />
    </WorldSvg>
  );
};

/** Centre of skin cell (row r, column c) in SkinCells' grid (matches the jitter there). */
export const skinCell = (r: number, c: number, size = 150) => ({
  x: c * size + (r % 2 ? size / 2 : 0) + (rand(r * 31 + c) - 0.5) * size * 0.12,
  y: r * size * 0.86 + (rand(r * 7 + c * 3) - 0.5) * size * 0.12,
});

/** Skin seen very close: a honeycomb of rounded cells, each with a nucleus. Covers `box`. */
export const SkinCells: React.FC<{box: readonly [number, number, number, number]; size?: number; hi?: {x: number; y: number}}> = ({box, size = 150, hi}) => {
  const cells = [];
  const dy = size * 0.86;
  for (let r = Math.floor(box[1] / dy) - 1; r <= Math.ceil(box[3] / dy) + 1; r++) {
    for (let c = Math.floor(box[0] / size) - 1; c <= Math.ceil(box[2] / size) + 1; c++) {
      const x = c * size + (r % 2 ? size / 2 : 0) + (rand(r * 31 + c) - 0.5) * size * 0.12;
      const y = r * dy + (rand(r * 7 + c * 3) - 0.5) * size * 0.12;
      const isHi = hi && Math.abs(x - hi.x) < 1 && Math.abs(y - hi.y) < 1;
      cells.push(
        <g key={`${r}_${c}`}>
          <ellipse cx={x} cy={y} rx={size * 0.5} ry={dy * 0.56} fill={isHi ? '#FBE5DA' : '#F4C3B0'} stroke={INK} strokeWidth={size * 0.045} />
          <circle cx={x + size * 0.06} cy={y - size * 0.04} r={size * 0.14} fill="#C9A7D9" stroke={INK} strokeWidth={size * 0.03} />
        </g>,
      );
    }
  }
  return <WorldSvg box={box}><rect x={box[0]} y={box[1]} width={box[2] - box[0]} height={box[3] - box[1]} fill="#E9A993" />{cells}</WorldSvg>;
};

/** One cell: membrane, nucleus, microtubules radiating from the middle to the edge (grow 0..1). */
export const CELL_RAYS = 14;
export const rayAngle = (i: number) => (i / CELL_RAYS) * Math.PI * 2 + 0.2 + 0.12 * Math.sin(i * 2.3);
export const Cell: React.FC<{cx: number; cy: number; R: number; t: number; grow?: number; hiRay?: number; hi?: number; children?: React.ReactNode}> = ({
  cx, cy, R, t, grow = 1, hiRay = -1, hi = 0, children,
}) => {
  const B = useBleedBox();
  const N = 64;
  const mem = Array.from({length: N}, (_, i) => {
    const a = (i / N) * Math.PI * 2;
    const r = R * (1 + 0.025 * Math.sin(a * 5 + t * 0.8) + 0.015 * Math.sin(a * 3 - t * 0.6));
    return `${(cx + Math.cos(a) * r).toFixed(1)},${(cy + Math.sin(a) * r * 0.92).toFixed(1)}`;
  });
  const rn = R * 0.27;
  return (
    <WorldSvg box={[Math.min(B[0], cx - R * 1.2), Math.min(B[1], cy - R * 1.2), Math.max(B[2], cx + R * 1.2), Math.max(B[3], cy + R * 1.2)]}>
      <path d={`M${mem.join(' L')} Z`} fill={CYTO} stroke={INK} strokeWidth={R * 0.03} strokeLinejoin="round" />
      {Array.from({length: CELL_RAYS}, (_, i) => {
        const a = rayAngle(i);
        const r0 = rn * 1.05;
        const r1 = lerp(r0, R * 0.9, clamp01(grow * 1.15 - (i % 3) * 0.06));
        if (r1 <= r0 + 1) return null;
        const bend = 0.18 * Math.sin(i * 1.7);
        const mx = cx + Math.cos(a + bend) * (r0 + r1) / 2;
        const my = cy + Math.sin(a + bend) * (r0 + r1) / 2 * 0.92;
        const d = `M${cx + Math.cos(a) * r0},${cy + Math.sin(a) * r0 * 0.92} Q${mx},${my} ${cx + Math.cos(a) * r1},${cy + Math.sin(a) * r1 * 0.92}`;
        const isHi = i === hiRay && hi > 0;
        return (
          <g key={i}>
            {isHi ? <path d={d} stroke={GOLD} strokeWidth={R * 0.07} fill="none" strokeLinecap="round" opacity={hi} /> : null}
            <path d={d} stroke={INK} strokeWidth={R * 0.032} fill="none" strokeLinecap="round" />
            <path d={d} stroke={TUB_B} strokeWidth={R * 0.016} fill="none" strokeLinecap="round" />
          </g>
        );
      })}
      <circle cx={cx} cy={cy} r={rn} fill="#C9B6E4" stroke={INK} strokeWidth={R * 0.028} />
      <circle cx={cx - rn * 0.25} cy={cy - rn * 0.15} r={rn * 0.32} fill="#A68BCF" stroke={INK} strokeWidth={R * 0.018} />
      {children}
    </WorldSvg>
  );
};
/** Point at fraction f (0 = nucleus edge, 1 = membrane) along cell ray i (matches Cell). */
export const rayPoint = (cx: number, cy: number, R: number, i: number, f: number) => {
  const a = rayAngle(i);
  const r0 = R * 0.27 * 1.05;
  const r1 = R * 0.9;
  const r = lerp(r0, r1, f);
  const bend = 0.18 * Math.sin(i * 1.7) * Math.sin(Math.PI * f) * 0.5;
  return {x: cx + Math.cos(a + bend) * r, y: cy + Math.sin(a + bend) * r * 0.92};
};

// ------------------------------------------------------------------------------------------------ props (SVG groups)
/** A cartoon battery standing for one ATP molecule. `crack` 0..1 snaps it in two. */
export const Battery: React.FC<{x: number; y: number; w?: number; rot?: number; crack?: number; s?: number; spent?: boolean}> = ({x, y, w = 90, rot = 0, crack = 0, s = 1, spent = false}) => {
  if (s <= 0.01) return null;
  const h = w * 0.5;
  const gap = crack * w * 0.35;
  const half = (side: -1 | 1) => (
    <g transform={`translate(${side * gap} ${crack * 18}) rotate(${side * crack * 22})`}>
      {side < 0 ? (
        <>
          <rect x={-w / 2} y={-h / 2} width={w / 2} height={h} rx={h * 0.22} fill={spent ? '#C9C2B2' : GOLD} stroke={INK} strokeWidth={6} />
          <rect x={-w / 2 + 8} y={-h / 2 + 8} width={w / 2 - 14} height={h - 16} rx={6} fill={spent ? '#B5AD9C' : '#7BC96F'} />
        </>
      ) : (
        <>
          <rect x={0} y={-h / 2} width={w / 2} height={h} rx={h * 0.22} fill={spent ? '#C9C2B2' : GOLD} stroke={INK} strokeWidth={6} />
          <rect x={w / 2 - 2} y={-h * 0.2} width={w * 0.1} height={h * 0.4} rx={3} fill={INK} />
          <rect x={6} y={-h / 2 + 8} width={w / 2 - 14} height={h - 16} rx={6} fill={spent ? '#B5AD9C' : '#7BC96F'} />
        </>
      )}
    </g>
  );
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      {half(-1)}
      {half(1)}
    </g>
  );
};

/** A bubble of membrane carrying proteins (a vesicle). */
export const Bubble: React.FC<{x: number; y: number; r: number; s?: number; t?: number}> = ({x, y, r, s = 1, t = 0}) => {
  if (s <= 0.01) return null;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle cx={0} cy={0} r={r} fill={VES} stroke={INK} strokeWidth={Math.max(5, r * 0.08)} />
      <circle cx={0} cy={0} r={r * 0.84} fill="none" stroke="#8CCBE6" strokeWidth={r * 0.06} />
      {[[-0.3, 0.1, 0.17, '#F2C14E'], [0.25, 0.25, 0.15, '#E8483F'], [0.05, -0.3, 0.14, '#7BC96F'], [-0.1, 0.42, 0.11, '#9C6ADE'], [0.4, -0.12, 0.12, '#F28C38']].map(([px, py, pr, c], i) => (
        <circle key={i} cx={(px as number) * r + Math.sin(t * 2 + i) * r * 0.04} cy={(py as number) * r + Math.cos(t * 1.7 + i) * r * 0.04} r={(pr as number) * r} fill={c as string} stroke={INK} strokeWidth={Math.max(3, r * 0.045)} />
      ))}
      <ellipse cx={-r * 0.38} cy={-r * 0.46} rx={r * 0.2} ry={r * 0.11} fill="#FFFFFF" opacity={0.8} transform={`rotate(-30 ${-r * 0.38} ${-r * 0.46})`} />
    </g>
  );
};

/** A bundle of instructions (mRNA): a loose pink ribbon ball with a few loops. */
export const Bundle: React.FC<{x: number; y: number; r: number; s?: number; t?: number}> = ({x, y, r, s = 1, t = 0}) => {
  if (s <= 0.01) return null;
  const pts = Array.from({length: 90}, (_, i) => {
    const u = i / 89;
    const a = u * Math.PI * 9;
    const rr = r * (0.35 + 0.55 * Math.abs(Math.sin(u * Math.PI * 3.3 + 0.4))) * (0.8 + 0.2 * Math.sin(t * 2 + u * 6));
    return `${(Math.cos(a) * rr).toFixed(1)},${(Math.sin(a * 1.07) * rr * 0.9).toFixed(1)}`;
  });
  const d = `M${pts.join(' L')}`;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d={d} stroke={INK} strokeWidth={r * 0.2} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} stroke={RNA} strokeWidth={r * 0.1} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
};

/** A burlap sack tied at the top; `open` 0..1 drops its sides. */
export const Sack: React.FC<{x: number; y: number; r: number; s?: number; open?: number; wob?: number}> = ({x, y, r, s = 1, open = 0, wob = 0}) => {
  if (s <= 0.01 || open >= 1) return null;
  const o = open;
  return (
    <g transform={`translate(${x} ${y}) scale(${s}) rotate(${wob})`} opacity={1 - o}>
      <path d={`M${-r * 0.95},${r * 0.2} C${-r * 1.05},${r * 0.95} ${r * 1.05},${r * 0.95} ${r * 0.95},${r * 0.2} C${r * 0.9},${-r * 0.5} ${r * 0.3},${-r * 0.7} ${r * 0.16},${-r * 0.82} L${-r * 0.16},${-r * 0.82} C${-r * 0.3},${-r * 0.7} ${-r * 0.9},${-r * 0.5} ${-r * 0.95},${r * 0.2} Z`}
        fill="#C9965A" stroke={INK} strokeWidth={r * 0.07} strokeLinejoin="round" transform={`translate(0 ${o * r * 0.6}) scale(${1 + o * 0.4}, ${1 - o * 0.6})`} />
      <path d={`M${-r * 0.3},${-r * 0.92} L${r * 0.3},${-r * 0.92} L${r * 0.42},${-r * 1.2} L${-r * 0.42},${-r * 1.2} Z`} fill="#C9965A" stroke={INK} strokeWidth={r * 0.06} strokeLinejoin="round" opacity={1 - o} />
      <rect x={-r * 0.24} y={-r * 0.92} width={r * 0.48} height={r * 0.12} rx={r * 0.05} fill={RED} stroke={INK} strokeWidth={r * 0.04} opacity={1 - o} />
      <path d={`M${-r * 0.5},${r * 0.1} q${r * 0.2},${r * 0.1} ${r * 0.4},0 M${r * 0.1},${r * 0.45} q${r * 0.2},${r * 0.1} ${r * 0.4},0`} stroke="#8E6234" strokeWidth={r * 0.05} fill="none" strokeLinecap="round" />
    </g>
  );
};

/** A stopwatch showing `sec` seconds (hand turns 60 deg per second); label underneath. */
export const Stopwatch: React.FC<{x: number; y: number; r: number; sec: number; s?: number; color?: string}> = ({x, y, r, sec, s = 1, color = '#FFFFFF'}) => {
  if (s <= 0.01) return null;
  const a = (sec / 6) * Math.PI * 2 - Math.PI / 2;
  const sweep = clamp01(sec / 6);
  const arc = sweep >= 0.999
    ? <circle cx={0} cy={0} r={r * 0.78} fill="#FFE3A3" />
    : sweep > 0.001
      ? <path d={`M0,0 L0,${-r * 0.78} A${r * 0.78},${r * 0.78} 0 ${sweep > 0.5 ? 1 : 0} 1 ${Math.cos(a) * r * 0.78},${Math.sin(a) * r * 0.78} Z`} fill="#FFE3A3" />
      : null;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-r * 0.18} y={-r * 1.32} width={r * 0.36} height={r * 0.3} rx={r * 0.06} fill={NAVY} stroke={INK} strokeWidth={r * 0.07} />
      <circle cx={0} cy={0} r={r} fill={NAVY} stroke={INK} strokeWidth={r * 0.08} />
      <circle cx={0} cy={0} r={r * 0.82} fill={color} stroke={INK} strokeWidth={r * 0.05} />
      {arc}
      {Array.from({length: 6}, (_, i) => {
        const b = (i / 6) * Math.PI * 2 - Math.PI / 2;
        return <line key={i} x1={Math.cos(b) * r * 0.62} y1={Math.sin(b) * r * 0.62} x2={Math.cos(b) * r * 0.76} y2={Math.sin(b) * r * 0.76} stroke={INK} strokeWidth={r * 0.06} strokeLinecap="round" />;
      })}
      <line x1={0} y1={0} x2={Math.cos(a) * r * 0.66} y2={Math.sin(a) * r * 0.66} stroke={RED} strokeWidth={r * 0.08} strokeLinecap="round" />
      <circle cx={0} cy={0} r={r * 0.09} fill={INK} />
    </g>
  );
};

/** A red X drawn on over 0.3 s from t0. */
export const RedX: React.FC<{t: number; t0: number; x: number; y: number; r: number}> = ({t, t0, x, y, r}) => {
  const u1 = clamp01((t - t0) / 0.15);
  const u2 = clamp01((t - t0 - 0.15) / 0.15);
  if (u1 <= 0) return null;
  return (
    <g>
      {[[u1, -1], [u2, 1]].map(([u, k], i) =>
        u > 0 ? (
          <g key={i}>
            <line x1={x - r} y1={y - r * k} x2={x - r + 2 * r * u} y2={y - r * k + 2 * r * k * u} stroke={INK} strokeWidth={r * 0.36} strokeLinecap="round" />
            <line x1={x - r} y1={y - r * k} x2={x - r + 2 * r * u} y2={y - r * k + 2 * r * k * u} stroke={RED} strokeWidth={r * 0.2} strokeLinecap="round" />
          </g>
        ) : null,
      )}
    </g>
  );
};

/** A chunky arrow from (x0, y0) to (x1, y1), drawn on with u (0..1). */
export const Arrow: React.FC<{x0: number; y0: number; x1: number; y1: number; u?: number; color?: string; w?: number; dash?: boolean}> = ({
  x0, y0, x1, y1, u = 1, color = GOLD, w = 16, dash = false,
}) => {
  if (u <= 0.01) return null;
  const x = lerp(x0, x1, u);
  const y = lerp(y0, y1, u);
  const a = Math.atan2(y1 - y0, x1 - x0);
  const hl = w * 2.4;
  const bx = x - Math.cos(a) * hl * 0.7;
  const by = y - Math.sin(a) * hl * 0.7;
  const head = `M${x},${y} L${x - Math.cos(a - 0.5) * hl},${y - Math.sin(a - 0.5) * hl} L${x - Math.cos(a + 0.5) * hl},${y - Math.sin(a + 0.5) * hl} Z`;
  return (
    <g>
      <line x1={x0} y1={y0} x2={bx} y2={by} stroke={INK} strokeWidth={w + 10} strokeLinecap="round" strokeDasharray={dash ? `${w * 1.6} ${w * 1.6}` : undefined} />
      <line x1={x0} y1={y0} x2={bx} y2={by} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash ? `${w * 1.6} ${w * 1.6}` : undefined} />
      <path d={head} fill={color} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    </g>
  );
};

/** A speech / note card: white rounded rectangle with ink outline (HTML, so text can sit inside). */
export const Card: React.FC<{x: number; y: number; w: number; h: number; s?: number; fill?: string; children?: React.ReactNode}> = ({x, y, w, h, s = 1, fill = '#FFFFFF', children}) => {
  if (s <= 0.01) return null;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h, transformOrigin: '50% 50%', transform: `scale(${s})`}}>
      <div style={{position: 'absolute', inset: 0, background: fill, border: `8px solid ${INK}`, borderRadius: 34, boxSizing: 'border-box'}} />
      {children}
    </div>
  );
};
