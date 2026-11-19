import React from 'react';
import {Img, staticFile} from 'remotion';
import {clamp01, easeInOutCubic, easeOutBack, lerp, progress, rand} from '../../kit/anim';
import {Dot, Swap} from '../../kit/Dot';
import {WorldSvg} from '../../kit/effects/WorldSvg';
import {fontFamily} from '../../kit/font';
import {useBleedBox} from '../../kit/Stage';
import {SECTIONS, WORDS} from './timeline';
import {S} from './sprites';

// Building blocks for "How long can a fish survive out of water?". Every scene is drawn on the kit Stage (1080x1080
// safe square; backgrounds cover the bleed box so 16:9 and 9:16 are both filled). Focal action stays above y ~860.
// Fish are Higgsfield cut-outs; water, mud, gills, book, cocoon, logs, rain and diagrams are drawn in code in the
// house style (thick even black outlines, flat colours).
export const INK = '#15151C';
export const GOLD = '#F2C14E';
export const RED = '#E8483F';
export const NAVY = '#2B3A8C';
export const WATER = '#7CC7EC';
export const WATER_DEEP = '#4F9FD1';
export const MUD = '#8A6A4A';
export const MUD_DARK = '#6B4F35';
export const GRASS = '#7FBF5E';
export const PINK = '#F39AA6';
export const O2 = '#BFE8FF';
export const W = 7; // outline width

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
export const secStart = (n: number) => SECTIONS[n - 1].at;
export const secEnd = (n: number) => SECTIONS[n - 1].at + SECTIONS[n - 1].dur;

// ------------------------------------------------------------------------------------------------ sprites
type Key = keyof typeof S;
/** A cut-out centred at (x, y), `w` wide; rot in degrees; pop scales about the centre. */
export const Cutout: React.FC<{k: Key; x: number; y: number; w: number; rot?: number; flip?: boolean; pop?: number; sx?: number; sy?: number; opacity?: number}> = ({
  k, x, y, w, rot = 0, flip = false, pop = 1, sx = 1, sy = 1, opacity = 1,
}) => {
  if (pop <= 0.01) return null;
  const sp = S[k];
  const s = w / sp.w;
  return (
    <div style={{position: 'absolute', left: x, top: y, opacity, transformOrigin: '0 0', transform: `rotate(${rot}deg) scale(${(flip ? -1 : 1) * pop * sx}, ${pop * sy})`}}>
      <Img src={staticFile(sp.src)} style={{position: 'absolute', left: -sp.centre[0] * s, top: -sp.centre[1] * s, width: sp.w * s, height: sp.h * s}} />
    </div>
  );
};

export type FishKey = 'goldfish' | 'pleco' | 'walkcat' | 'snakehead' | 'mudskipper' | 'lungfish' | 'rivulus';
/** Eye (sprite px) of each fish cut-out, measured from the trimmed pictures. */
export const EYE: Record<FishKey, readonly [number, number]> = {
  goldfish: [1560, 600], pleco: [1519, 528], walkcat: [1479, 219], snakehead: [1616, 293], mudskipper: [1589, 110],
  lungfish: [1613, 168], rivulus: [1598, 246],
};
/** World position of a sprite point for a fish drawn with <Fish> (no rotation). */
export const fishPt = (k: FishKey, x: number, y: number, w: number, px: number, py: number, flip = false) => {
  const sp = S[k];
  const s = w / sp.w;
  return {x: x + (flip ? -1 : 1) * (px - sp.centre[0]) * s, y: y + (py - sp.centre[1]) * s};
};

export type FishMode = 'swim' | 'wriggle' | 'flop' | 'still' | 'row';
/** A fish cut-out with life: swim = gentle bob and tilt; wriggle = side-to-side body swing (walking on land);
 * flop = gasping flips on the ground; row = small forward surges. */
export const Fish: React.FC<{k: FishKey; t: number; x: number; y: number; w: number; mode?: FishMode; flip?: boolean; pop?: number; seed?: number; rot?: number; sy?: number; opacity?: number}> = ({
  k, t, x, y, w, mode = 'swim', flip = false, pop = 1, seed = 0, rot = 0, sy = 1, opacity = 1,
}) => {
  const ph = seed * 1.7;
  let dx = 0, dy = 0, r = rot, sx = 1, syy = sy;
  if (mode === 'swim') {
    dy = Math.sin(t * 2.1 + ph) * w * 0.012;
    r += Math.sin(t * 2.1 + ph + 0.8) * 2.5;
    sx = 1 + Math.sin(t * 6 + ph) * 0.012;
  } else if (mode === 'wriggle') {
    r += Math.sin(t * 7 + ph) * 6;
    dy = -Math.abs(Math.sin(t * 7 + ph)) * w * 0.02;
    sx = 1 + Math.sin(t * 14 + ph) * 0.02;
  } else if (mode === 'row') {
    const c = (t * 1.6 + ph / 6) % 1;
    r += Math.sin(c * Math.PI * 2) * 4;
    syy *= 1 - 0.04 * Math.sin(c * Math.PI * 2);
  } else if (mode === 'flop') {
    const c = (t * 1.3 + ph / 6) % 1;
    const up = c < 0.35 ? Math.sin((c / 0.35) * Math.PI) : 0;
    dy = -up * w * 0.08;
    r += up * 14 * (Math.floor(t * 1.3 + ph / 6) % 2 ? 1 : -1);
  }
  return <Cutout k={k} x={x + dx} y={y + dy} w={w} rot={r} flip={flip} pop={pop} sx={sx} sy={syy} opacity={opacity} />;
};

/** Dot with the fish episode's sprite set. */
export const FDot: React.FC<{t: number; swaps: readonly Swap[]; x: number; y: number; h?: number; bounces?: readonly number[]; rock?: number; shadow?: boolean}> = ({
  t, swaps, x, y, h = 300, bounces, rock, shadow,
}) => <Dot t={t} sprites={S as never} swaps={swaps} feet={{x, y}} headR={h * 0.155} bounces={bounces} rock={rock} shadow={shadow} />;

// ------------------------------------------------------------------------------------------------ backgrounds
/** Flat background over the whole visible bleed box, optional ground band from `ground` down. */
export const Backdrop: React.FC<{color: string; ground?: number; groundColor?: string; line?: boolean}> = ({color, ground, groundColor = MUD, line = true}) => {
  const [x0, y0, x1, y1] = useBleedBox();
  return (
    <>
      <div style={{position: 'absolute', left: x0, top: y0, width: x1 - x0, height: y1 - y0, background: color}} />
      {ground !== undefined ? (
        <div style={{position: 'absolute', left: x0, top: ground, width: x1 - x0, height: y1 - ground, background: groundColor, borderTop: line ? `${W}px solid ${INK}` : undefined}} />
      ) : null}
    </>
  );
};

/** A body of water from `top` to `bottom` between x0..x1 (defaults: the bleed box) with a gently waving surface. */
export const Water: React.FC<{t: number; top: number; bottom?: number; x0?: number; x1?: number; color?: string; amp?: number; murky?: boolean}> = ({
  t, top, bottom, x0, x1, color = WATER, amp = 8, murky = false,
}) => {
  const [bx0, , bx1, by1] = useBleedBox();
  const a = x0 ?? bx0, b = x1 ?? bx1, bot = bottom ?? by1;
  if (bot - top < 2) return null;
  const n = 24;
  let d = `M ${a} ${bot} L ${a} ${top}`;
  for (let i = 0; i <= n; i++) {
    const x = a + ((b - a) * i) / n;
    d += ` L ${x} ${top + Math.sin(x / 70 + t * 2.2) * amp}`;
  }
  d += ` L ${b} ${bot} Z`;
  let line = '';
  for (let i = 0; i <= n; i++) {
    const x = a + ((b - a) * i) / n;
    line += `${i ? 'L' : 'M'} ${x} ${top + Math.sin(x / 70 + t * 2.2) * amp}`;
  }
  return (
    <WorldSvg box={[a - 20, top - amp - 20, b + 20, bot + 20]}>
      <path d={d} fill={murky ? '#8FA77A' : color} opacity={0.92} />
      <path d={line} fill="none" stroke={INK} strokeWidth={W} strokeLinecap="round" />
    </WorldSvg>
  );
};

// ------------------------------------------------------------------------------------------------ small things
/** Oxygen bubble: a light-blue ball with an outline and a tiny O2 label. */
export const O2Dot: React.FC<{x: number; y: number; r?: number; pop?: number; label?: boolean; fill?: string}> = ({x, y, r = 22, pop = 1, label = true, fill = O2}) => {
  if (pop <= 0.01) return null;
  const rr = r * pop;
  return (
    <div style={{position: 'absolute', left: x - rr, top: y - rr, width: rr * 2, height: rr * 2, borderRadius: '50%', background: fill, border: `${Math.max(3, rr * 0.18)}px solid ${INK}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
      {label && rr > 14 ? <span style={{fontFamily, fontSize: rr * 0.78, color: NAVY, lineHeight: 1}}>O₂</span> : null}
    </div>
  );
};

/** A clear air bubble with a glint. */
export const Bubble: React.FC<{x: number; y: number; r: number; pop?: number}> = ({x, y, r, pop = 1}) => {
  if (pop <= 0.01) return null;
  const rr = r * pop;
  return (
    <div style={{position: 'absolute', left: x - rr, top: y - rr, width: rr * 2, height: rr * 2, borderRadius: '50%', background: 'rgba(235,248,255,0.75)', border: `${Math.max(3, rr * 0.14)}px solid ${INK}`, boxSizing: 'border-box'}}>
      <div style={{position: 'absolute', left: rr * 0.3, top: rr * 0.25, width: rr * 0.42, height: rr * 0.3, borderRadius: '50%', background: '#FFFFFF'}} />
    </div>
  );
};

/** Bubbles rising from (x, y) between t0 and t1, one every `every` s, popping at `top`. */
export const RisingBubbles: React.FC<{t: number; t0: number; t1: number; x: number; y: number; top: number; every?: number; r?: number; seed?: number}> = ({
  t, t0, t1, x, y, top, every = 0.45, r = 14, seed = 1,
}) => {
  const out: React.ReactNode[] = [];
  const speed = 160;
  const life = (y - top) / speed;
  for (let k = 0, b = t0; b < t1; k++, b = t0 + k * every) {
    const age = t - b;
    if (age < 0 || age > life) continue;
    const rr = r * (0.7 + 0.6 * rand(seed * 97 + k));
    out.push(<Bubble key={k} x={x + Math.sin(age * 5 + k) * 10} y={y - age * speed} r={rr} pop={Math.min(1, age / 0.15, (life - age) / 0.1)} />);
  }
  return <>{out}</>;
};

/** Straight arrow from (x0,y0) to (x1,y1), drawn on between t0 and t0+0.35. */
export const Arrow: React.FC<{t: number; t0: number; t1?: number; x0: number; y0: number; x1: number; y1: number; color?: string; w?: number; curve?: number}> = ({
  t, t0, t1 = Infinity, x0, y0, x1, y1, color = '#FFFFFF', w = 14, curve = 0,
}) => {
  if (t < t0 || t > t1) return null;
  const u = easeInOutCubic(clamp01((t - t0) / 0.35));
  const mx = (x0 + x1) / 2 - (y1 - y0) * curve, my = (y0 + y1) / 2 + (x1 - x0) * curve;
  const q = (s: number) => ({x: (1 - s) * (1 - s) * x0 + 2 * (1 - s) * s * mx + s * s * x1, y: (1 - s) * (1 - s) * y0 + 2 * (1 - s) * s * my + s * s * y1});
  const pts = Array.from({length: 21}, (_, i) => q((i / 20) * u));
  const d = pts.map((p, i) => `${i ? 'L' : 'M'} ${p.x} ${p.y}`).join(' ');
  const e = pts[20], f = pts[18];
  const ang = Math.atan2(e.y - f.y, e.x - f.x);
  const hl = w * 2.2;
  const head = `M ${e.x + Math.cos(ang) * hl * 0.4} ${e.y + Math.sin(ang) * hl * 0.4} L ${e.x + Math.cos(ang + 2.5) * hl} ${e.y + Math.sin(ang + 2.5) * hl} L ${e.x + Math.cos(ang - 2.5) * hl} ${e.y + Math.sin(ang - 2.5) * hl} Z`;
  const box = [Math.min(x0, x1, mx) - 80, Math.min(y0, y1, my) - 80, Math.max(x0, x1, mx) + 80, Math.max(y0, y1, my) + 80] as const;
  return (
    <WorldSvg box={box}>
      <path d={d} fill="none" stroke={INK} strokeWidth={w + W * 2} strokeLinecap="round" />
      {u > 0.6 ? <path d={head} fill={INK} stroke={INK} strokeWidth={W * 2} strokeLinejoin="round" /> : null}
      <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" />
      {u > 0.6 ? <path d={head} fill={color} stroke={color} strokeWidth={1} strokeLinejoin="round" /> : null}
    </WorldSvg>
  );
};

/** Text in the caption font with a thick outline, centred on (x, y); pops in at t0, out at t1. */
export const Tag: React.FC<{t: number; t0: number; t1?: number; x: number; y: number; size?: number; color?: string; rot?: number; children: React.ReactNode}> = ({
  t, t0, t1 = Infinity, x, y, size = 64, color = '#FFFFFF', rot = 0, children,
}) => {
  if (t < t0 || t > t1) return null;
  const s = easeOutBack(clamp01((t - t0) / 0.25), 2.4) * (t1 === Infinity ? 1 : 1 - clamp01((t - (t1 - 0.15)) / 0.15));
  if (s <= 0.01) return null;
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) rotate(${rot}deg) scale(${s})`, whiteSpace: 'nowrap', fontFamily, fontSize: size, color, WebkitTextStroke: `${size * 0.16}px ${INK}`, paintOrder: 'stroke fill', lineHeight: 1}}>
      {children}
    </div>
  );
};

/** Red cross drawn over a box (two strokes, the second after the first). */
export const Cross: React.FC<{t: number; t0: number; x: number; y: number; w: number; h: number}> = ({t, t0, x, y, w, h}) => {
  const a = clamp01((t - t0) / 0.18), b = clamp01((t - t0 - 0.18) / 0.18);
  if (a <= 0) return null;
  const l = (u: number, x1: number, y1: number, x2: number, y2: number) => `M ${x1} ${y1} L ${lerp(x1, x2, u)} ${lerp(y1, y2, u)}`;
  return (
    <WorldSvg box={[x - w, y - h, x + w, y + h]}>
      {[l(a, x - w / 2, y - h / 2, x + w / 2, y + h / 2), b > 0 ? l(b, x + w / 2, y - h / 2, x - w / 2, y + h / 2) : ''].map((d, i) =>
        d ? (
          <g key={i}>
            <path d={d} stroke={INK} strokeWidth={30} strokeLinecap="round" />
            <path d={d} stroke={RED} strokeWidth={16} strokeLinecap="round" />
          </g>
        ) : null,
      )}
    </WorldSvg>
  );
};

/** Falling rain streaks over a box. */
export const Rain: React.FC<{t: number; box: readonly [number, number, number, number]; n?: number; on?: number}> = ({t, box: [x0, y0, x1, y1], n = 40, on = 1}) => {
  if (on <= 0.01) return null;
  const out: React.ReactNode[] = [];
  for (let i = 0; i < n * on; i++) {
    const sp = 900 + 300 * rand(i * 7 + 1);
    const ph = rand(i * 13 + 2);
    const y = y0 + ((t * sp + ph * (y1 - y0)) % (y1 - y0));
    const x = x0 + rand(i * 29 + 3) * (x1 - x0) - (y - y0) * 0.15;
    out.push(<path key={i} d={`M ${x} ${y} L ${x - 8} ${y + 46}`} stroke="#CFE6FF" strokeWidth={6} strokeLinecap="round" opacity={0.85} />);
  }
  return <WorldSvg box={[x0 - 200, y0, x1, y1 + 60]}>{out}</WorldSvg>;
};

/** Round card (a white panel with an outline) for diagrams. */
export const Card: React.FC<{x: number; y: number; w: number; h: number; pop?: number; color?: string; children?: React.ReactNode}> = ({x, y, w, h, pop = 1, color = '#FFF8EC', children}) => {
  if (pop <= 0.01) return null;
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, transform: `scale(${pop})`, borderRadius: 40, background: color, border: `${W}px solid ${INK}`, boxSizing: 'border-box', overflow: 'hidden'}}>
      {children}
    </div>
  );
};

export const popIn = (t: number, t0: number, t1 = Infinity) => {
  if (t < t0 || t > t1) return 0;
  return easeOutBack(clamp01((t - t0) / 0.3), 2) * (t1 === Infinity ? 1 : 1 - clamp01((t - (t1 - 0.2)) / 0.2));
};
export const ease = (t: number, t0: number, t1: number) => easeInOutCubic(progress(t, t0, t1));

// ------------------------------------------------------------------------------------------------ gills
/**
 * Close-up of a gill: a curved bony arch with a row of thin pink plates (lamellae) hanging from it, each with red
 * blood vessels. open = 1 plates spread apart (in water), 0 = collapsed and stuck together. water = 0..1 water level
 * in the panel. cells = 0..1 the rivulus' cell mass filling the gaps. flow = time for drifting water particles.
 */
export const Gill: React.FC<{t: number; x: number; y: number; w: number; open: number; water?: number; cells?: number; flow?: number; o2?: number}> = ({
  t, x, y, w, open, water = 0, cells = 0, flow = 0, o2 = 0,
}) => {
  const n = 9;
  const h = w * 0.62;
  const left = x - w / 2, top = y - h / 2;
  const plateW = w * 0.05;
  const span = lerp(w * 0.16, w * 0.78, open); // total width the plates spread over
  const plates = Array.from({length: n}, (_, i) => {
    const cx = x - span / 2 + (span * i) / (n - 1);
    const lean = (i - (n - 1) / 2) * lerp(5, 0.6, open);
    return {cx, lean};
  });
  const ptop = top + h * 0.2, pbot = top + h * 0.86;
  const out: React.ReactNode[] = [];
  // water fill
  if (water > 0) {
    const wy = lerp(top + h, top, water);
    out.push(<rect key="w" x={left} y={wy} width={w} height={top + h - wy} fill={WATER} opacity={0.8} />);
    out.push(<path key="wl" d={`M ${left} ${wy} L ${left + w} ${wy}`} stroke={INK} strokeWidth={5} />);
  }
  // cell mass between plates
  if (cells > 0) {
    for (let i = 0; i < n - 1; i++) {
      const a = plates[i].cx + plateW / 2, b = plates[i + 1].cx - plateW / 2;
      const gap = b - a;
      const blobH = (pbot - ptop) * 0.85 * cells;
      for (let j = 0; j < 4; j++) {
        const r = Math.min(gap * 0.5, (blobH / 4) * 0.62) * clamp01(cells * 1.4 - j * 0.15);
        if (r <= 1) continue;
        out.push(<circle key={`c${i}-${j}`} cx={(a + b) / 2} cy={pbot - r - j * (blobH / 4)} r={r} fill="#F7C9A8" stroke={INK} strokeWidth={4} />);
      }
    }
  }
  plates.forEach((p, i) => {
    const d = `M ${p.cx - plateW / 2} ${ptop} L ${p.cx + plateW / 2} ${ptop} L ${p.cx + plateW / 2 + Math.sin((p.lean * Math.PI) / 180) * (pbot - ptop)} ${pbot} Q ${p.cx + Math.sin((p.lean * Math.PI) / 180) * (pbot - ptop)} ${pbot + plateW * 1.1} ${p.cx - plateW / 2 + Math.sin((p.lean * Math.PI) / 180) * (pbot - ptop)} ${pbot} Z`;
    out.push(<path key={`p${i}`} d={d} fill={PINK} stroke={INK} strokeWidth={5} strokeLinejoin="round" />);
    const sx = Math.sin((p.lean * Math.PI) / 180) * (pbot - ptop);
    out.push(<path key={`v${i}`} d={`M ${p.cx} ${ptop + 6} L ${p.cx + sx} ${pbot - 4}`} stroke={RED} strokeWidth={4} strokeLinecap="round" />);
  });
  // the arch they hang from
  out.push(<path key="arch" d={`M ${x - w * 0.46} ${ptop + 10} Q ${x} ${ptop - h * 0.22} ${x + w * 0.46} ${ptop + 10}`} fill="none" stroke={INK} strokeWidth={34} strokeLinecap="round" />);
  out.push(<path key="arch2" d={`M ${x - w * 0.46} ${ptop + 10} Q ${x} ${ptop - h * 0.22} ${x + w * 0.46} ${ptop + 10}`} fill="none" stroke="#F4E3C8" strokeWidth={20} strokeLinecap="round" />);
  // water particles flowing through the gaps
  if (flow > 0 && water > 0.5) {
    for (let i = 0; i < n - 1; i++) {
      const gx = (plates[i].cx + plates[i + 1].cx) / 2;
      for (let j = 0; j < 2; j++) {
        const u = (t * 0.45 + rand(i * 5 + j) ) % 1;
        out.push(<circle key={`f${i}-${j}`} cx={gx} cy={lerp(ptop - 20, pbot + 40, u)} r={6} fill="#FFFFFF" opacity={flow * Math.sin(u * Math.PI)} />);
      }
    }
  }
  return (
    <>
      <WorldSvg box={[left - 30, top - 60, left + w + 30, top + h + 30]}>{out}</WorldSvg>
      {o2 > 0
        ? Array.from({length: n - 1}, (_, i) => {
            const gx = (plates[i].cx + plates[i + 1].cx) / 2;
            const u = (t * 0.4 + rand(i * 11)) % 1;
            // in open water they drift down the gap and fade into a plate; with collapsed plates they bounce off the top
            const yy = open > 0.5 ? lerp(ptop - 60, pbot - 20, u) : ptop - 60 - Math.abs(Math.sin(u * Math.PI * 2)) * 50;
            return <O2Dot key={i} x={gx + (open > 0.5 ? 0 : (i - 4) * 24)} y={yy} r={18} pop={o2 * (open > 0.5 ? Math.sin(u * Math.PI) : 1)} label={false} />;
          })
        : null}
    </>
  );
};

/** A book (side view), pages fanned open by `open` 0..1, standing on its spine at (x, y). */
export const Book: React.FC<{x: number; y: number; h: number; open: number}> = ({x, y, h, open}) => {
  const n = 9;
  const out: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const a = lerp(-4 + i, -70 + (140 * i) / (n - 1), open) * (Math.PI / 180);
    const ex = x + Math.sin(a) * h, ey = y - Math.cos(a) * h;
    const isCover = i === 0 || i === n - 1;
    out.push(<path key={i} d={`M ${x} ${y} Q ${(x + ex) / 2 + Math.cos(a) * 18} ${(y + ey) / 2 + Math.sin(a) * 18} ${ex} ${ey}`} fill="none" stroke={INK} strokeWidth={isCover ? 22 : 14} strokeLinecap="round" />);
    out.push(<path key={`i${i}`} d={`M ${x} ${y} Q ${(x + ex) / 2 + Math.cos(a) * 18} ${(y + ey) / 2 + Math.sin(a) * 18} ${ex} ${ey}`} fill="none" stroke={isCover ? NAVY : '#FFFDF5'} strokeWidth={isCover ? 10 : 4} strokeLinecap="round" />);
  }
  return <WorldSvg box={[x - h - 40, y - h - 40, x + h + 40, y + 40]}>{out}</WorldSvg>;
};

/** Number counting from a to b between t0 and t1, with a suffix. */
export const Counter: React.FC<{t: number; t0: number; t1: number; a: number; b: number; x: number; y: number; size?: number; suffix?: string; color?: string; tShow?: number}> = ({
  t, t0, t1, a, b, x, y, size = 90, suffix = '', color = GOLD, tShow,
}) => {
  const show = tShow ?? t0;
  if (t < show) return null;
  const v = Math.round(lerp(a, b, easeInOutCubic(progress(t, t0, t1))));
  return (
    <Tag t={t} t0={show} x={x} y={y} size={size} color={color}>
      {v.toLocaleString('en-US')}
      {suffix}
    </Tag>
  );
};

// re-exports so sections.tsx imports from one place
export {Dot, WorldSvg, easeOutBack, lerp, clamp01, progress, rand};
