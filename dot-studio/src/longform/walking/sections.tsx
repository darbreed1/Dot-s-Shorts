import React from 'react';
import {clamp01, easeInCubic, easeInOutCubic, easeOutBack, easeOutCubic, lerp, popScale, progress, rand, wobble} from '../../kit/anim';
import {Pictogram} from '../../kit/effects/Pictogram';
import {ThoughtCloud} from '../../kit/effects/ThoughtCloud';
import {Glint, SweatDrop} from '../../kit/effects/small';
import {WorldSvg} from '../../kit/effects/WorldSvg';
import {useBleedBox} from '../../kit/Stage';
import {N1, STEP2_PUSH, STEP2_TAKE, STEPS1, STEPS2A, STEPS3A, STEPS3LAB, T1, T2, T3, T4, T5, T6} from './beats';
import {
  Arrow, BLUE, Battery, Bubble, Bundle, CYTO, Card, Cell, Cutout, Cyto, DYN, DotRig, Dynein, Floor, GOLD, INK, Iris, KIN, Kinesin, NAVY, Paper, RED,
  RedX, Sack, SkinCells, Stopwatch, TUB_B, Tag, Track, Txt, Zoom, dotPoint, dynTop, gait, inchGait, kinTail, pop, popOut, rayPoint, skinCell, stepsN, walkN, zoomK,
} from './parts';
import {S} from './sprites';

// One component per chapter (stage px, 1080x1080 safe square), each picking its shot from the voice beats in
// beats.ts. Chapters 1-5 also render alone as vertical Shorts, so none of them depends on an earlier one.

type P = {t: number};
const FLOOR = 840;
const ORANGE = '#F28C38';

/** svg that covers the visible stage (for walkers, tracks and other world drawings) */
const Svg: React.FC<{children: React.ReactNode}> = ({children}) => {
  const B = useBleedBox();
  return <WorldSvg box={B}>{children}</WorldSvg>;
};

/** A thin leader line from a label to a part. */
const Leader: React.FC<{t: number; t0: number; t1?: number; x0: number; y0: number; x1: number; y1: number}> = ({t, t0, t1 = Infinity, x0, y0, x1, y1}) => {
  const u = clamp01((t - t0) / 0.25) * (t1 === Infinity ? 1 : 1 - clamp01((t - t1 + 0.15) / 0.15));
  if (u <= 0.01) return null;
  return (
    <g opacity={u}>
      <line x1={x0} y1={y0} x2={lerp(x0, x1, u)} y2={lerp(y0, y1, u)} stroke={INK} strokeWidth={6} strokeLinecap="round" strokeDasharray="2 12" />
      <circle cx={lerp(x0, x1, u)} cy={lerp(y0, y1, u)} r={8} fill={INK} />
    </g>
  );
};

/** A worn-out part: a dented grey bubble with a sticking plaster. */
const Junk: React.FC<{x: number; y: number; r: number; s?: number}> = ({x, y, r, s = 1}) => {
  if (s <= 0.01) return null;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d={`M${-r},0 C${-r},${-r * 0.7} ${-r * 0.4},${-r * 1.05} ${r * 0.1},${-r * 0.95} C${r * 0.4},${-r * 0.7} ${r * 0.6},${-r * 1.0} ${r * 0.95},${-r * 0.4} C${r * 1.1},${r * 0.3} ${r * 0.6},${r} 0,${r} C${-r * 0.6},${r} ${-r},${r * 0.6} ${-r},0 Z`}
        fill="#B9B3A6" stroke={INK} strokeWidth={Math.max(5, r * 0.08)} strokeLinejoin="round" />
      <g transform={`rotate(-30) translate(${-r * 0.1} ${r * 0.1})`}>
        <rect x={-r * 0.45} y={-r * 0.14} width={r * 0.9} height={r * 0.28} rx={r * 0.1} fill="#F4C9A0" stroke={INK} strokeWidth={Math.max(4, r * 0.05)} />
        <rect x={-r * 0.12} y={-r * 0.14} width={r * 0.24} height={r * 0.28} fill="#E8B285" stroke={INK} strokeWidth={Math.max(3, r * 0.04)} />
      </g>
      <path d={`M${r * 0.2},${r * 0.35} q${r * 0.15},${-r * 0.1} ${r * 0.3},0`} stroke={INK} strokeWidth={Math.max(4, r * 0.05)} fill="none" strokeLinecap="round" />
    </g>
  );
};

/** A U-turn sign with a red X: "doesn't turn around". */
const NoUTurn: React.FC<{t: number; t0: number; t1: number; x: number; y: number; r: number}> = ({t, t0, t1, x, y, r}) => {
  const s = popOut(t, t0, t1);
  if (s <= 0.01) return null;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle cx={0} cy={0} r={r} fill="#FFFFFF" stroke={INK} strokeWidth={r * 0.1} />
      <path d={`M${-r * 0.3},${r * 0.5} L${-r * 0.3},${-r * 0.1} A${r * 0.3},${r * 0.3} 0 0 1 ${r * 0.3},${-r * 0.1} L${r * 0.3},${r * 0.25}`} fill="none" stroke={INK} strokeWidth={r * 0.16} strokeLinecap="round" />
      <path d={`M${r * 0.1},${r * 0.15} L${r * 0.3},${r * 0.45} L${r * 0.5},${r * 0.15}`} fill="none" stroke={INK} strokeWidth={r * 0.16} strokeLinecap="round" strokeLinejoin="round" />
      <line x1={-r * 0.7} y1={-r * 0.7} x2={r * 0.7} y2={r * 0.7} stroke={RED} strokeWidth={r * 0.16} strokeLinecap="round" />
    </g>
  );
};

// ================================================================================================ 1 Something is walking
const HAND = [760, 900]; // palm centre in the dot_hand sprite
const D1 = {x: 430, y: FLOOR, r: 95};
const SKIN = 135;
const SKIN_HI = skinCell(5, 4, SKIN); // the skin cell we dive into

export const S1: React.FC<P> = ({t}) => {
  const palm = dotPoint('dot_hand', HAND[0], HAND[1], D1.x, D1.y, D1.r);
  const B = useBleedBox();
  // ---- the hand, then a dive into the skin
  const zoomU = easeInCubic(progress(t, T1.zoom, T1.skin + 0.55));
  const kHand = t < T1.zoom ? lerp(1, 1.12, progress(t, T1.start - 0.6, T1.zoom)) : zoomK(zoomU, 1.12, 16);
  const iris1 = 1100 * easeInOutCubic(progress(t, T1.skin - 0.1, T1.skin + 0.6));
  const kSkin = t < T1.cell ? zoomK(progress(t, T1.skin, T1.cell), 0.7, 1) : zoomK(easeInCubic(progress(t, T1.cell, T1.cell + 0.9)), 1, 7);
  const iris2 = 1100 * easeInOutCubic(progress(t, T1.cell + 0.45, T1.cell + 1.05));
  // ---- the cell, then a dive into one microtubule
  const CX = 540;
  const CY = 470;
  const R = 400;
  const HI_RAY = 1;
  const into = rayPoint(CX, CY, R, HI_RAY, 0.62);
  const kCell = t < T1.on - 0.2 ? zoomK(progress(t, T1.cell + 0.5, T1.on), 0.82, 1) : zoomK(easeInCubic(progress(t, T1.on - 0.2, T1.on + 0.55)), 1, 7);
  const iris3 = 1100 * easeInOutCubic(progress(t, T1.on + 0.15, T1.on + 0.75));

  const handScene = (
    <>
      <Paper />
      <Zoom fx={palm.x} fy={palm.y} k={kHand} cx={lerp(palm.x, 540, clamp01(zoomU * 3))} cy={lerp(palm.y, 540, clamp01(zoomU * 3))}>
        <Floor y={FLOOR} />
        <DotRig t={t} swaps={[{at: 0, pose: 'dot_hand'}, {at: T1.fig - 0.05, pose: 'dot_shrug', style: 'squash'}, {at: T1.zoom - 0.4, pose: 'dot_hand', style: 'squash'}]} x={D1.x} y={D1.y} headR={D1.r} />
        <Glint t={t} t0={T1.walking} x={palm.x + 6} y={palm.y + 10} r={22} dur={0.7} />
      </Zoom>
      <ThoughtCloud t={t} t0={T1.fig} t1={T1.zoom - 0.25} x={790} y={210} w={400} h={250} from={{x: 520, y: 340}}>
        {[-50, 0, 50].map((dy, i) => (
          <path key={i} d={`M-130,${dy} q32,-26 65,0 t65,0 t65,0 t65,0`} stroke={i === 1 ? '#5AA9E6' : '#9FC9EC'} strokeWidth={14} fill="none" strokeLinecap="round" transform={`translate(${((t * 60) % 65) - 32} 0)`} />
        ))}
      </ThoughtCloud>
      <Tag t={t} t0={T1.fig + 0.1} t1={T1.zoom - 0.25} x={790} y={420} size={60}>a figure of speech?</Tag>
    </>
  );
  const H = SKIN_HI;
  const skinBox = [H.x + (B[0] - 540) / kSkin, H.y + (B[1] - 540) / kSkin, H.x + (B[2] - 540) / kSkin, H.y + (B[3] - 540) / kSkin] as const;
  const skinScene = (
    <Zoom fx={H.x} fy={H.y} k={kSkin}>
      <SkinCells box={skinBox} size={SKIN} hi={t > T1.cell - 0.3 ? H : undefined} />
    </Zoom>
  );
  const cellScene = (
    <>
      <Cyto t={t} color="#F4C3B0" drift={0.3} />
      <Zoom fx={into.x} fy={into.y} k={kCell} cx={lerp(into.x, 540, clamp01((t - (T1.on - 0.2)) / 0.4))} cy={lerp(into.y, 540, clamp01((t - (T1.on - 0.2)) / 0.4))}>
        <Cell cx={CX} cy={CY} R={R} t={t} grow={easeOutCubic(progress(t, T1.web - 0.2, T1.edges + 0.4))} hiRay={HI_RAY} hi={popScale(t, T1.tracks - 0.1, T1.on + 1, 0.2, 0.2) * (0.7 + 0.3 * Math.sin(t * 9))}>
          {/* cargo dots already running out along the tracks */}
          {t > T1.spread
            ? Array.from({length: 10}, (_, i) => {
                const f = ((t - T1.spread) * 0.22 + rand(i + 5)) % 1;
                const p = rayPoint(CX, CY, R, (i * 3) % 14, f);
                return <circle key={i} cx={p.x} cy={p.y} r={12} fill={GOLD} stroke={INK} strokeWidth={5} />;
              })
            : null}
        </Cell>
      </Zoom>
      <Tag t={t} t0={T1.micro} t1={T1.on - 0.2} x={540} y={74} size={64}>microtubules</Tag>
      <Tag t={t} t0={T1.tracks} t1={T1.on - 0.2} x={into.x + 150} y={into.y - 70} size={58} color={GOLD}>tracks</Tag>
    </>
  );

  // ---- close-up on the track: kinesin, its parts, the slow-motion step, then walking
  const TY = 640;
  const X0 = 430;
  const n = t < T1.soNo - 0.2 ? N1(t) : 2 + stepsN(t, STEPS1, 0.32);
  const g = gait(n, 80);
  const camX = Math.max(0, X0 + g.mid - 600);
  const kp = pop(t, T1.kin - 0.1);
  const tail = kinTail(X0, TY, n);
  const cargoY = (y: number) => lerp(y - 600, y, easeOutBack(clamp01((t - (T1.grabs - 0.2)) / 0.5), 1.4));
  const headA = {x: X0 + g.ax - camX, y: TY - 26};
  const headB = {x: X0 + g.bx - camX, y: TY - 26};
  const close = (
    <>
      <Cyto t={t} />
      <Svg>
        <g transform={`translate(${-camX} 0)`}>
          <Track x0={B[0] + camX} x1={B[2] + camX} y={TY} />
          {kp > 0.01 ? (
            <g transform={`translate(${X0 + 40} ${TY}) scale(${kp}) translate(${-X0 - 40} ${-TY})`}>
              <Kinesin x0={X0} y={TY} n={n} glowB={popScale(t, T1.one, T1.other + 0.5, 0.2, 0.3)}
                cargo={t > T1.grabs - 0.2 ? (x, y) => <Bubble x={x} y={cargoY(y) - 62} r={70} t={t} /> : undefined} />
            </g>
          ) : null}
          {/* the swing path of the moving head */}
          {t > T1.other - 0.1 && t < T1.lands + 0.8 ? (
            <path d={`M${X0},${TY - 60} Q${X0 + 80},${TY - 200} ${X0 + 160},${TY - 60}`} fill="none" stroke={INK} strokeWidth={6} strokeDasharray="6 14" strokeLinecap="round" opacity={0.6} />
          ) : null}
        </g>
        <Leader t={t} t0={T1.tail} t1={T1.one} x0={tail.x - camX - 190} y0={tail.y - 20} x1={tail.x - camX - 12} y1={tail.y + 14} />
        <Leader t={t} t0={T1.stalk} t1={T1.one} x0={tail.x - camX + 230} y0={TY - 200} x1={tail.x - camX + 50} y1={TY - 200} />
        <Leader t={t} t0={T1.feet} t1={T1.one} x0={540} y0={TY + 130} x1={headA.x} y1={headA.y + 12} />
        <Leader t={t} t0={T1.feet} t1={T1.one} x0={540} y0={TY + 130} x1={headB.x} y1={headB.y + 12} />
      </Svg>
      <Tag t={t} t0={T1.kin} t1={T1.tail - 0.1} x={540} y={74} size={70} color={GOLD}>kinesin</Tag>
      <Tag t={t} t0={T1.tail} t1={T1.one} x={tail.x - camX - 260} y={tail.y - 30} size={60}>tail</Tag>
      <Tag t={t} t0={T1.stalk} t1={T1.one} x={tail.x - camX + 320} y={TY - 200} size={60}>stalk</Tag>
      <Tag t={t} t0={T1.feet} t1={T1.one} x={540} y={TY + 160} size={60}>feet</Tag>
      {t > T1.sci && t < T1.one ? (
        <Svg>
          <RedX t={t} t0={T1.sci + 0.3} x={540} y={TY + 160} r={46} />
        </Svg>
      ) : null}
      <Tag t={t} t0={T1.heads} t1={T1.one} x={730} y={TY + 160} size={66} color={GOLD}>heads</Tag>
      <Tag t={t} t0={T1.one} t1={T1.other} x={headB.x + 40} y={TY + 150} size={58}>holds on</Tag>
      <Tag t={t} t0={T1.other + 0.2} t1={T1.swap} x={X0 + 330 - camX} y={TY - 150} size={58}>swings past</Tag>
      <Tag t={t} t0={T1.swap} t1={T1.soNo} x={X0 + 400 - camX} y={TY - 150} size={58} color={GOLD}>swap</Tag>
      {/* Dot standing on the track, watching (he scrolls away once it walks off) */}
      {t > T1.on + 0.4 ? (
        <DotRig t={t} x={150 - camX} y={TY + 4} headR={46} shadow={false}
          swaps={[{at: 0, pose: 'dot_magnify'}, {at: T1.sci - 0.05, pose: 'dot_scratch', style: 'squash'}, {at: T1.onHeads - 0.05, pose: 'dot_surprised', style: 'squash'},
            {at: T1.one - 0.05, pose: 'dot_point', style: 'squash'}, {at: T1.soNo - 0.05, pose: 'dot_aha', style: 'squash'}]} />
      ) : null}
      <Tag t={t} t0={T1.cells} x={540} y={74} size={64}>a protein, walking</Tag>
    </>
  );

  if (t < T1.skin + 0.6) {
    return (
      <>
        {handScene}
        <Iris x={540} y={540} r={iris1}>{skinScene}</Iris>
      </>
    );
  }
  if (t < T1.cell + 1.05) {
    return (
      <>
        {skinScene}
        <Iris x={540} y={540} r={iris2}>{cellScene}</Iris>
      </>
    );
  }
  if (t < T1.on + 0.75) {
    return (
      <>
        {cellScene}
        <Iris x={540} y={540} r={iris3}>{close}</Iris>
      </>
    );
  }
  return close;
};

// ================================================================================================ 2 One step, one battery
const TY2 = 740;
/** The ATP battery that lands on the front head and snaps; returns null outside its life. */
const AtpDrop: React.FC<{t: number; land: number; x: number; y: number; w?: number}> = ({t, land, x, y, w = 92}) => {
  if (t < land - 0.45 || t > land + 0.9) return null;
  const fall = clamp01((t - (land - 0.45)) / 0.45);
  const yy = lerp(y - 420, y, easeInCubic(fall));
  const crack = clamp01((t - land - 0.12) / 0.2);
  const fade = 1 - clamp01((t - land - 0.6) / 0.3);
  return <Battery x={x} y={yy - crack * 30} w={w} crack={crack} s={fade} spent={crack > 0.5} />;
};

export const S2: React.FC<P> = ({t}) => {
  const B = useBleedBox();
  const X0 = 260;
  // ---- walking with a battery per step, then the slow "grabs one, breaks it" demo
  const n = stepsN(t, [...STEPS2A, STEP2_PUSH, STEP2_TAKE], 0.3);
  const g = gait(n, 80);
  const camX = Math.max(0, X0 + g.mid - 560);
  const steps = [...STEPS2A, STEP2_PUSH, STEP2_TAKE];
  // the batteries: from "battery" on, each regular step is preceded by one landing on the front head
  const landings = [...STEPS2A.filter((s) => s > T2.battery - 0.2).map((s) => s - 0.25), T2.grabs + 0.2, T2.break2 + 0.1];
  const frontAt = (tt: number) => {
    const gg = gait(stepsN(tt, steps, 0.3), 80);
    return X0 + Math.max(gg.ax, gg.bx);
  };
  // the latest finished step, for the "8 nm" bracket
  const done = steps.filter((s) => t > s + 0.3);
  const last = done.length ? done[done.length - 1] : -1;
  const walkScene = (
    <>
      <Cyto t={t} />
      <Svg>
        <g transform={`translate(${-camX} 0)`}>
          <Track x0={B[0] + camX} x1={B[2] + camX} y={TY2} />
          <Kinesin x0={X0} y={TY2} n={n} cargo={(x, y) => <Bubble x={x} y={y - 62} r={70} t={t} />} />
          {last > 0 && t < T2.batteryIs - 0.1 ? (() => {
            const m1 = X0 + gait(done.length, 80).mid;
            const m0 = m1 - 80;
            const u = pop(t, last + 0.3);
            return (
              <g opacity={Math.min(1, u)}>
                <line x1={m0} y1={TY2 + 96} x2={m1} y2={TY2 + 96} stroke={INK} strokeWidth={7} />
                <line x1={m0} y1={TY2 + 80} x2={m0} y2={TY2 + 112} stroke={INK} strokeWidth={7} />
                <line x1={m1} y1={TY2 + 80} x2={m1} y2={TY2 + 112} stroke={INK} strokeWidth={7} />
              </g>
            );
          })() : null}
          {landings.map((l, i) => (
            <AtpDrop key={i} t={t} land={l} x={frontAt(l)} y={TY2 - 72} />
          ))}
        </g>
      </Svg>
      {last > 0 && t < T2.batteryIs - 0.1 ? (
        <Tag t={t} t0={last + 0.3} x={X0 + gait(done.length, 80).mid + 80 - camX} y={TY2 + 96} size={46}>8 nm</Tag>
      ) : null}
      <Tag t={t} t0={T2.each + 0.1} t1={T2.walkOf} x={540} y={90} size={72}>8 nanometres a step</Tag>
      <Tag t={t} t0={T2.walkOf + 0.2} t1={T2.batteryIs} x={540} y={90} size={72} color={GOLD}>kinesin</Tag>
      {/* the ATP card */}
      {t > T2.batteryIs - 0.2 && t < T2.but - 0.1 ? (
        <>
          <Card x={300} y={40} w={480} h={230} s={popOut(t, T2.batteryIs - 0.1, T2.but - 0.1)} />
          <Svg>
            <Battery x={440} y={155} w={170} s={popOut(t, T2.batteryIs, T2.but - 0.1)} />
          </Svg>
          <Tag t={t} t0={T2.atp} t1={T2.but - 0.1} x={650} y={135} size={70} color={GOLD}>ATP</Tag>
          <Tag t={t} t0={T2.fuel} t1={T2.but - 0.1} x={650} y={215} size={46}>fuel</Tag>
        </>
      ) : null}
      <Tag t={t} t0={T2.exactly} t1={T2.but - 0.1} x={540} y={830} size={50}>one battery, one step</Tag>
    </>
  );
  if (t < T2.but - 0.1) return walkScene;

  // ---- how small is 8 nm? Dot with a ruler
  if (t < T2.ruler - 0.1) {
    return (
      <>
        <Paper />
        <Floor y={FLOOR} />
        <DotRig t={t} x={300} y={FLOOR} headR={82} swaps={[{at: 0, pose: 'dot_ruler'}, {at: T2.help - 0.05, pose: 'dot_shrug', style: 'squash'}]} />
        <Tag t={t} t0={T2.but} x={700} y={200} size={84} color={GOLD}>8 nm</Tag>
        <Tag t={t} t0={T2.how + 0.1} t1={T2.nmIs} x={700} y={320} size={58}>how small?</Tag>
        <Tag t={t} t0={T2.nmIs} x={700} y={330} size={50}>1 nanometre =</Tag>
        <Tag t={t} t0={T2.million} x={700} y={420} size={50}>a millionth of a mm</Tag>
      </>
    );
  }

  // ---- the ruler zoom: millimetres, then one human hair
  if (t < T2.time - 0.1) {
    const k1 = zoomK(easeInOutCubic(progress(t, T2.mm, T2.mm + 1.1)), 48, 700);
    const pxmm = t < T2.hair ? k1 : zoomK(easeInOutCubic(progress(t, T2.hair, T2.hair + 1.2)), 700, 7000);
    const HAIR = 6.5; // mm position of the hair
    const focus = lerp(5.2, HAIR, clamp01(progress(t, T2.mm, T2.mm + 1.1)));
    const X = (mm: number) => 540 + (mm - focus) * pxmm;
    const ticks = [];
    const step = pxmm > 3000 ? 0.01 : pxmm > 300 ? 0.1 : 1;
    const m0 = Math.floor((focus - 700 / pxmm) / step);
    const m1 = Math.ceil((focus + 700 / pxmm) / step);
    for (let i = m0; i <= m1 && ticks.length < 400; i++) {
      const mm = i * step;
      const big = Math.abs(mm - Math.round(mm)) < 1e-6;
      const mid = !big && Math.abs(mm * 10 - Math.round(mm * 10)) < 1e-6;
      const h = big ? 120 : mid ? 80 : 46;
      ticks.push(<line key={i} x1={X(mm)} y1={330} x2={X(mm)} y2={330 + h} stroke={INK} strokeWidth={big ? 8 : 5} />);
    }
    const hairW = 0.08 * pxmm;
    const showHair = t > T2.hair - 0.3;
    return (
      <>
        <Paper />
        <Svg>
          <rect x={B[0]} y={330} width={B[2] - B[0]} height={240} fill="#FFD866" />
          <line x1={B[0]} y1={330} x2={B[2]} y2={330} stroke={INK} strokeWidth={9} />
          <line x1={B[0]} y1={570} x2={B[2]} y2={570} stroke={INK} strokeWidth={9} />
          {ticks}
          {t > T2.mm && t < T2.hair ? (
            <g opacity={clamp01((t - T2.mm) / 0.3)}>
              <line x1={X(6)} y1={290} x2={X(7)} y2={290} stroke={RED} strokeWidth={8} />
              <line x1={X(6)} y1={266} x2={X(6)} y2={314} stroke={RED} strokeWidth={8} />
              <line x1={X(7)} y1={266} x2={X(7)} y2={314} stroke={RED} strokeWidth={8} />
            </g>
          ) : null}
          {showHair ? (
            <g opacity={clamp01((t - T2.hair + 0.3) / 0.3)}>
              <rect x={X(HAIR) - hairW / 2} y={B[1]} width={hairW} height={B[3] - B[1]} fill="#6B4226" stroke={INK} strokeWidth={8} />
              <rect x={X(HAIR) - hairW * 0.3} y={B[1]} width={hairW * 0.12} height={B[3] - B[1]} fill="#8E5C38" />
            </g>
          ) : null}
          {t > T2.tenK - 0.1 ? (
            <g opacity={clamp01((t - T2.tenK + 0.1) / 0.25)}>
              <line x1={X(HAIR) - hairW / 2} y1={260} x2={X(HAIR) + hairW / 2} y2={260} stroke={INK} strokeWidth={8} />
              <line x1={X(HAIR) - hairW / 2} y1={236} x2={X(HAIR) - hairW / 2} y2={284} stroke={INK} strokeWidth={8} />
              <line x1={X(HAIR) + hairW / 2} y1={236} x2={X(HAIR) + hairW / 2} y2={284} stroke={INK} strokeWidth={8} />
            </g>
          ) : null}
        </Svg>
        <Tag t={t} t0={T2.mm} t1={T2.hair} x={540} y={170} size={66}>1 mm</Tag>
        <Tag t={t} t0={T2.big} t1={T2.hair} x={540} y={680} size={52}>far too big</Tag>
        <Tag t={t} t0={T2.hair + 0.2} t1={T2.tenK} x={540} y={170} size={60}>one human hair</Tag>
        <Tag t={t} t0={T2.tenK} x={540} y={170} size={66} color={GOLD}>about 10,000 steps</Tag>
        <DotRig t={t} x={150} y={FLOOR} headR={50} swaps={[{at: 0, pose: 'dot_ruler'}, {at: T2.still - 0.05, pose: 'dot_scratch', style: 'squash'}]} />
      </>
    );
  }

  // ---- try time instead: the fingernail and the six-second wait
  const FX = 800;
  const sec = clamp01((t - T2.wait) / 6.2) * 6;
  const grow = clamp01((t - T2.wait) / 6.2);
  const inset = {x: 330, y: 400, r: 250};
  const insetS = popOut(t, T2.wait - 0.2, T2.end + 5);
  const nInset = stepsN(t, [T2.wait + 5.9], 0.3);
  return (
    <>
      <Paper />
      {t > T2.nails - 0.2 ? (
        <Svg>
          <g transform={`translate(0 ${lerp(400, 0, easeOutCubic(progress(t, T2.nails - 0.2, T2.nails + 0.4)))})`}>
            <path d={`M${FX - 190},${B[3]} L${FX - 190},${420} C${FX - 190},${200} ${FX + 190},${200} ${FX + 190},${420} L${FX + 190},${B[3]} Z`} fill="#FFF1D6" stroke={INK} strokeWidth={10} />
            <path d={`M${FX - 120},${560} L${FX - 120},${380} C${FX - 120},${290} ${FX + 120},${290} ${FX + 120},${380} L${FX + 120},${560} C${FX + 60},${590} ${FX - 60},${590} ${FX - 120},${560} Z`} fill="#F7C9C2" stroke={INK} strokeWidth={8} />
            <path d={`M${FX - 112},${360} C${FX - 100},${290} ${FX + 100},${290} ${FX + 112},${360} C${FX + 60},${335} ${FX - 60},${335} ${FX - 112},${360} Z`} fill="#FFFFFF" stroke={INK} strokeWidth={6} />
            {[0, 1, 2].map((i) => <line key={i} x1={FX - 200} y1={640 + i * 60} x2={FX - 140} y2={640 + i * 60} stroke={INK} strokeWidth={6} strokeLinecap="round" opacity={0.4} />)}
          </g>
        </Svg>
      ) : null}
      {t < T2.nails ? (
        <>
          <Floor y={FLOOR} />
          <DotRig t={t} x={540} y={FLOOR} headR={82} swaps={[{at: 0, pose: 'dot_watch'}]} bounces={[T2.time + 0.3, T2.time + 0.62]} />
        </>
      ) : null}
      <Tag t={t} t0={T2.avg + 0.3} t1={T2.wait - 0.2} x={540} y={90} size={64} color={GOLD}>8 nm every 6 seconds</Tag>
      {/* the wait: stopwatch, and a magnified look at the nail's edge next to a kinesin */}
      {t > T2.wait - 0.2 ? (
        <>
          <Svg>
            <Stopwatch x={960} y={120} r={80} sec={sec} s={pop(t, T2.wait - 0.2)} />
          </Svg>
          <Tag t={t} t0={T2.wait} x={840} y={110} size={60}>{`${Math.min(6, Math.floor(sec + 0.0001))} s`}</Tag>
          <Tag t={t} t0={T2.wait + 0.4} x={inset.x + 155} y={inset.y - 170} size={40} color={RED}>8 nm</Tag>
          {insetS > 0.01 ? (
            <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1080, transformOrigin: `${inset.x}px ${inset.y}px`, transform: `scale(${insetS})`}}>
              <Iris x={inset.x} y={inset.y} r={inset.r}>
                <Svg>
                  <rect x={inset.x - inset.r} y={inset.y - inset.r} width={inset.r * 2} height={inset.r * 2} fill={CYTO} />
                  <rect x={inset.x - inset.r} y={inset.y - 40 - grow * 80} width={inset.r * 2} height={inset.r * 2} fill="#FFFFFF" />
                  <rect x={inset.x - inset.r} y={inset.y + 40 - grow * 80} width={inset.r * 2} height={inset.r * 2} fill="#F7C9C2" />
                  <line x1={inset.x - inset.r} y1={inset.y - 40 - grow * 80} x2={inset.x + inset.r} y2={inset.y - 40 - grow * 80} stroke={INK} strokeWidth={8} />
                  <line x1={inset.x + 130} y1={inset.y - 40} x2={inset.x + 180} y2={inset.y - 40} stroke={RED} strokeWidth={7} />
                  <line x1={inset.x + 130} y1={inset.y - 120} x2={inset.x + 180} y2={inset.y - 120} stroke={RED} strokeWidth={7} />
                  <line x1={inset.x + 155} y1={inset.y - 40} x2={inset.x + 155} y2={inset.y - 120} stroke={RED} strokeWidth={5} strokeDasharray="6 8" />
                  <rect x={inset.x - inset.r} y={inset.y + 120} width={inset.r * 2} height={inset.r} fill={CYTO} />
                  <Track x0={inset.x - inset.r} x1={inset.x + inset.r} y={inset.y + 190} D={80} h={44} />
                  <Kinesin x0={inset.x - 150} y={inset.y + 190} n={nInset} D={80} s={0.55} />
                </Svg>
              </Iris>
            </div>
          ) : null}
          <Tag t={t} t0={T2.wait + 0.2} x={inset.x} y={inset.y + inset.r + 46} size={46}>the nail's edge, magnified</Tag>
        </>
      ) : null}
      <Tag t={t} t0={T2.oneKin - 0.2} x={540} y={90} size={66} color={GOLD}>+1 kinesin step</Tag>
    </>
  );
};

// ================================================================================================ 3 It limps
const TY3 = 660;
/** A mini track and kinesin inside a panel card, either walking or inching, with dwell bars underneath. */
const Panel: React.FC<{t: number; x: number; label: string; mode: 'walk' | 'inch'; s: number; n: number; bars?: readonly number[]; barsAt?: number; win?: number}> = ({
  t, x, label, mode, s, n, bars = [], barsAt = Infinity, win = 0,
}) => {
  if (s <= 0.01) return null;
  const W = 480;
  const H = 560;
  const ty = 330;
  const k = 0.55;
  const D = 80 * k;
  const g = mode === 'inch' ? inchGait(n, D / k) : gait(n, D / k);
  const shift = Math.max(0, 90 + g.mid * k - 200); // the camera follows the walker
  return (
    <div style={{position: 'absolute', left: x, top: 110, width: W, height: H, transformOrigin: '50% 50%', transform: `scale(${s})`}}>
      <div style={{position: 'absolute', inset: 0, background: win > 0 ? '#FFF6D6' : '#FFFFFF', border: `8px solid ${win > 0 ? GOLD : INK}`, borderRadius: 34, overflow: 'hidden'}}>
        <WorldSvg box={[0, 0, W, H]}>
          <rect x={0} y={0} width={W} height={H} fill={CYTO} opacity={0.6} />
          <g transform={`translate(${-shift} 0)`}>
            <Track x0={shift - 20} x1={shift + W + 20} y={ty} D={D} h={34} />
            <Kinesin x0={90} y={ty} n={n} D={D} s={k} mode={mode} colA={KIN} colB={ORANGE} />
          </g>
          {bars.map((b, i) =>
            t > barsAt + i * 0.25 ? (
              <rect key={i} x={70 + i * 70} y={500 - b * 90} width={46} height={b * 90} rx={8} fill={b > 0.7 ? ORANGE : KIN} stroke={INK} strokeWidth={5}
                transform={`translate(0 ${(1 - easeOutBack(clamp01((t - barsAt - i * 0.25) / 0.3))) * 0})`} />
            ) : null,
          )}
          {bars.length ? <line x1={50} y1={500} x2={W - 50} y2={500} stroke={INK} strokeWidth={5} /> : null}
        </WorldSvg>
      </div>
      <div style={{position: 'absolute', left: 0, top: -6, width: W}}>
        <Txt x={W / 2} y={60} size={58}>{label}</Txt>
      </div>
    </div>
  );
};

export const S3: React.FC<P> = ({t}) => {
  const B = useBleedBox();
  const X0 = 300;
  // ---- the limping walk (opening) and in the lab
  if (t < T3.argued - 0.2 || (t >= T3.y2003 - 0.2 && t < T3.cant - 0.3)) {
    const lab = t >= T3.y2003 - 0.2;
    const times = lab ? STEPS3LAB : STEPS3A;
    const n = stepsN(t, times, 0.28);
    const g = gait(n, 80);
    const x0 = lab ? 260 : X0;
    const camX = Math.max(0, x0 + g.mid - 600);
    const tail = kinTail(x0, TY3, n);
    const bars = [T3.fast1, T3.slow1, T3.fast2, T3.slow2];
    return (
      <>
        <Cyto t={t} />
        <Svg>
          <g transform={`translate(${-camX} 0)`}>
            <Track x0={B[0] + camX} x1={B[2] + camX} y={TY3} />
            <Kinesin x0={x0} y={TY3} n={n} colA={ORANGE} colB={KIN} glowA={lab ? popScale(t, T3.oneLeg, T3.limps2 + 0.8, 0.2, 0.3) : 0}
              cargo={(x, y) => (lab ? (
                <g>
                  <circle cx={x} cy={y - 70} r={78} fill="#EAF6FF" stroke={INK} strokeWidth={7} />
                  <ellipse cx={x - 26} cy={y - 100} rx={22} ry={12} fill="#FFFFFF" />
                </g>
              ) : <Bubble x={x} y={y - 62} r={70} t={t} />)} />
          </g>
          {/* the laser that holds the bead */}
          {lab && t > T3.laser - 0.2 ? (
            <g opacity={clamp01((t - T3.laser + 0.2) / 0.3) * (0.85 + 0.15 * Math.sin(t * 20))}>
              <path d={`M${tail.x - camX - 60},${B[1]} L${tail.x - camX + 60},${B[1]} L${tail.x - camX + 14},${tail.y - 70} L${tail.x - camX - 14},${tail.y - 70} Z`} fill={RED} opacity={0.35} />
              <line x1={tail.x - camX} y1={B[1]} x2={tail.x - camX} y2={tail.y - 70} stroke={RED} strokeWidth={8} />
            </g>
          ) : null}
          {lab ? <Pictogram x={110} y={FLOOR + 20} h={250} color={NAVY} coat scale={pop(t, T3.stanford)} /> : null}
          {/* dwell bars: fast, slow, fast, slow */}
          {lab && t > T3.pauses - 0.2
            ? bars.map((b, i) => {
                const h = i % 2 === 0 ? 70 : 170;
                const u = easeOutBack(clamp01((t - b) / 0.3));
                return t > b ? <rect key={i} x={640 + i * 90} y={300 - h * u} width={60} height={h * u} rx={10} fill={i % 2 === 0 ? KIN : ORANGE} stroke={INK} strokeWidth={6} /> : null;
              })
            : null}
          {lab && t > T3.pauses - 0.2 ? <line x1={610} y1={300} x2={1000} y2={300} stroke={INK} strokeWidth={6} /> : null}
        </Svg>
        {!lab ? <Tag t={t} t0={T3.limps} t1={T3.argued - 0.3} x={540} y={90} size={76} color={GOLD}>it limps</Tag> : null}
        {lab ? <Tag t={t} t0={T3.y2003} t1={T3.pauses - 0.2} x={540} y={90} size={76}>2003</Tag> : null}
        {lab ? <Tag t={t} t0={T3.laser} t1={T3.pauses - 0.2} x={760} y={190} size={50}>a laser holds a bead</Tag> : null}
        {lab ? <Tag t={t} t0={T3.timed} t1={T3.pauses - 0.2} x={760} y={270} size={50}>and times every step</Tag> : null}
        {lab
          ? ['fast', 'slow', 'fast', 'slow'].map((w, i) => (
              <Tag key={i} t={t} t0={[T3.fast1, T3.slow1, T3.fast2, T3.slow2][i]} x={670 + i * 90} y={345} size={40}>{w}</Tag>
            ))
          : null}
        {lab ? <Tag t={t} t0={T3.oneLeg} x={540} y={90} size={60} color={ORANGE}>one leg is always slow</Tag> : null}
        {lab && t > T3.limps2 - 0.2 ? (
          <DotRig t={t} x={980} y={TY3 + 4} headR={44} shadow={false} swaps={[{at: 0, pose: 'dot_surprised'}]} />
        ) : null}
      </>
    );
  }
  // ---- two ideas side by side: walking or inching
  const pairStart = t < T3.y2003 ? T3.walked - 0.2 : T3.cant - 0.3;
  const sL = pop(t, pairStart);
  const sR = t < T3.y2003 ? pop(t, T3.or - 0.1) : pop(t, T3.cant - 0.2);
  const nL = walkN(t, pairStart + 0.2, 0.7, 0.3);
  const nR = walkN(t, (t < T3.y2003 ? T3.or : T3.cant) + 0.1, 0.55, 0.28);
  const second = t > T3.y2003;
  return (
    <>
      <Paper />
      {t < T3.walked - 0.1 ? (
        <>
          <Svg>
            <Pictogram x={330} y={FLOOR} h={330} color={NAVY} coat scale={pop(t, T3.years)} />
            <Pictogram x={750} y={FLOOR} h={330} color="#4F7F52" coat scale={pop(t, T3.years + 0.2)} />
          </Svg>
          <Tag t={t} t0={T3.argued} x={330 + wobble(t, T3.argued, 8)} y={360} size={110} color={GOLD}>?</Tag>
          <Tag t={t} t0={T3.argued + 0.3} x={750 + wobble(t, T3.argued + 0.3, 8)} y={360} size={110} color={GOLD}>?</Tag>
          <Tag t={t} t0={T3.years + 0.1} x={540} y={110} size={60}>how does it use its two feet?</Tag>
        </>
      ) : (
        <>
          <Panel t={t} x={40} label="walking" mode="walk" s={sL} n={nL} bars={second ? [0.4, 1, 0.4, 1] : []} barsAt={T3.happens} win={t > T3.walks - 0.1 ? 1 : 0} />
          <Panel t={t} x={560} label="inchworm" mode="inch" s={sR} n={nR} bars={second ? [0.4, 0.4, 0.4, 0.4] : []} barsAt={T3.every} />
          {t > T3.apart - 0.1 && t < T3.y2003 - 0.2 ? <Tag t={t} t0={T3.apart} x={540} y={400} size={130} color={GOLD}>?</Tag> : null}
          {second ? (
            <Svg>
              <RedX t={t} t0={T3.walks - 0.05} x={800} y={390} r={150} />
            </Svg>
          ) : null}
          {second ? <Tag t={t} t0={T3.cant + 0.2} t1={T3.happens} x={800} y={740} size={50}>same foot always leads</Tag> : null}
          {second ? <Tag t={t} t0={T3.take} t1={T3.flaw} x={280} y={740} size={50}>feet take turns</Tag> : null}
          {second ? <Tag t={t} t0={T3.flaw} x={540} y={740} size={60} color={GOLD}>the limp proves it walks</Tag> : null}
          {!second ? <Tag t={t} t0={T3.turns} t1={T3.or} x={280} y={740} size={46}>feet take turns</Tag> : null}
          {!second ? <Tag t={t} t0={T3.same} t1={T3.apart} x={800} y={740} size={46}>same foot always in front</Tag> : null}
        </>
      )}
    </>
  );
};

// ================================================================================================ 4 The one going backwards
export const S4: React.FC<P> = ({t}) => {
  const B = useBleedBox();
  // ---- opening: kinesin heads right, dynein comes the other way and they pass
  if (t < T4.inside - 0.1) {
    const TY = 660;
    const nK = walkN(t, T4.start - 0.7, 0.5, 0.28);
    const nD = walkN(t, T4.start - 0.6, 0.66, 0.34);
    return (
      <>
        <Cyto t={t} />
        <Svg>
          <Track x0={B[0]} x1={B[2]} y={TY} />
          <Dynein x0={1080} y={TY} n={nD} cargo={(x, y) => <Junk x={x} y={y - 50} r={56} />} />
          <Kinesin x0={60} y={TY} n={nK} cargo={(x, y) => <Bubble x={x} y={y - 62} r={66} t={t} />} />
        </Svg>
        <Tag t={t} t0={T4.other} x={540} y={90} size={66} color={DYN}>the other way</Tag>
      </>
    );
  }
  // ---- the cell: cargo out along the tracks (kinesin), worn-out parts back (dynein)
  if (t < T4.ride - 0.1) {
    const CX = 540;
    const CY = 470;
    const R = 400;
    const outU = t > T4.out - 0.3;
    const backU = t > T4.back - 0.2;
    return (
      <>
        <Cyto t={t} color="#F4C3B0" drift={0.3} />
        <Zoom fx={540} fy={470} k={zoomK(progress(t, T4.inside - 0.1, T4.ride), 0.85, 1)} cy={470}>
          <Cell cx={CX} cy={CY} R={R} t={t}>
            {Array.from({length: 14}, (_, i) => {
              const f = ((t - T4.inside) * 0.2 + rand(i + 2)) % 1;
              const p = rayPoint(CX, CY, R, i, f);
              return outU ? <circle key={`o${i}`} cx={p.x} cy={p.y} r={13} fill={GOLD} stroke={INK} strokeWidth={5} /> : null;
            })}
            {Array.from({length: 10}, (_, i) => {
              const f = 1 - (((t - T4.back) * 0.18 + rand(i + 9)) % 1);
              const p = rayPoint(CX, CY, R, (i * 3 + 1) % 14, f);
              return backU ? <circle key={`b${i}`} cx={p.x} cy={p.y} r={14} fill="#B9B3A6" stroke={INK} strokeWidth={5} /> : null;
            })}
          </Cell>
          <Svg>
            {outU ? <Arrow x0={rayPoint(CX, CY, R, 3, 0.15).x} y0={rayPoint(CX, CY, R, 3, 0.15).y} x1={rayPoint(CX, CY, R, 3, 0.95).x} y1={rayPoint(CX, CY, R, 3, 0.95).y} u={easeOutCubic(progress(t, T4.out, T4.out + 0.8))} color={GOLD} /> : null}
            {backU ? <Arrow x0={rayPoint(CX, CY, R, 10, 0.95).x} y0={rayPoint(CX, CY, R, 10, 0.95).y} x1={rayPoint(CX, CY, R, 10, 0.15).x} y1={rayPoint(CX, CY, R, 10, 0.15).y} u={easeOutCubic(progress(t, T4.back, T4.back + 0.8))} color="#B9B3A6" /> : null}
          </Svg>
        </Zoom>
        <Tag t={t} t0={T4.micro} t1={T4.out} x={540} y={74} size={62}>microtubules</Tag>
        <Tag t={t} t0={T4.kin} x={300} y={74} size={58} color={GOLD}>out: kinesin</Tag>
        <Tag t={t} t0={T4.worn} x={780} y={74} size={58}>back: worn-out parts</Tag>
      </>
    );
  }
  // ---- dynein up close, then both on one track going opposite ways
  const TY = 690;
  const meet = T4.same - 0.2;
  const nDp = Math.min(4, t < T4.centre ? 0 : walkN(t, T4.centre, 0.7, 0.34));
  const nKp = Math.min(3, t < meet ? 0 : walkN(t, meet, 0.6, 0.28));
  if (t < T4.answer - 0.1) {
    const kinS = pop(t, T4.bigger - 0.1);
    const dTop = dynTop(480, TY, nDp);
    const kTop = kinTail(740, TY, nKp);
    return (
      <>
        <Cyto t={t} />
        <Svg>
          <Track x0={B[0]} x1={B[2]} y={TY} />
          <g transform={`translate(480 ${TY}) scale(${pop(t, T4.ride - 0.1)}) translate(-480 ${-TY})`}>
            <Dynein x0={480} y={TY} n={nDp} cargo={(x, y) => <Junk x={x} y={y - 50} r={58} />} />
          </g>
          {kinS > 0.01 ? (
            <g transform={`translate(780 ${TY}) scale(${kinS}) translate(-780 ${-TY})`}>
              <Kinesin x0={740} y={TY} n={nKp} cargo={(x, y) => <Bubble x={x} y={y - 60} r={62} t={t} />} />
            </g>
          ) : null}
          {t > T4.opposite - 0.2 ? (
            <>
              <Arrow x0={640} y0={810} x1={900} y1={810} u={easeOutCubic(progress(t, T4.opposite - 0.2, T4.opposite + 0.4))} color={GOLD} />
              <Arrow x0={440} y0={810} x1={180} y1={810} u={easeOutCubic(progress(t, T4.opposite - 0.2, T4.opposite + 0.4))} color={DYN} />
            </>
          ) : null}
          <NoUTurn t={t} t0={T4.neither + 0.2} t1={T4.answer - 0.1} x={kTop.x} y={kTop.y - 170} r={56} />
          <NoUTurn t={t} t0={T4.neither + 0.4} t1={T4.answer - 0.1} x={dTop.x} y={dTop.y - 160} r={56} />
        </Svg>
        <Tag t={t} t0={T4.dyn} t1={T4.same - 0.2} x={330} y={80} size={70} color={DYN}>dynein</Tag>
        <Tag t={t} t0={T4.bigger + 0.2} t1={T4.same - 0.2} x={800} y={80} size={54}>kinesin</Tag>
        <Tag t={t} t0={T4.centre + 0.2} t1={T4.same - 0.2} x={330} y={800} size={52}>back toward the centre</Tag>
        <Tag t={t} t0={T4.same} t1={T4.know} x={540} y={90} size={60}>same tracks</Tag>
        <Tag t={t} t0={T4.know + 0.2} t1={T4.neither} x={540} y={90} size={60} color={GOLD}>which way?</Tag>
        {t > T4.know - 0.2 ? (
          <DotRig t={t} x={540} y={TY + 4} headR={46} shadow={false} swaps={[{at: 0, pose: 'dot_scratch'}, {at: T4.neither, pose: 'dot_shrug', style: 'squash'}]} />
        ) : null}
      </>
    );
  }
  // ---- the answer is in the track: pieces that all point one way; plus and minus ends
  const TYB = 500;
  const D = 120;
  const arrows = clamp01((t - T4.point) / 0.4);
  const hi = popScale(t, T4.built, T4.point + 1, 0.2, 0.3);
  const nK2 = t < T4.plus - 0.2 ? 0 : walkN(t, T4.plus - 0.2, 0.5, 0.28);
  const nD2 = t < T4.otherEnd - 0.4 ? 0 : walkN(t, T4.otherEnd - 0.4, 0.62, 0.32);
  const signU = easeOutCubic(progress(t, T4.sign - 0.1, T4.sign + 0.4));
  return (
    <>
      <Cyto t={t} />
      <Svg>
        {signU > 0.01 ? (
          <path d={`M${60},${TYB - 30} L${900},${TYB - 30} L${900},${TYB - 90} L${1040},${TYB + 60} L${900},${TYB + 210} L${900},${TYB + 150} L${60},${TYB + 150} Z`} fill={GOLD} stroke={INK} strokeWidth={10} strokeLinejoin="round" opacity={signU} />
        ) : null}
        <Track x0={60} x1={1020} y={TYB} D={D} h={120} arrows={arrows} hi={hi} exact />
        <rect x={40} y={TYB - 6} width={30} height={132} rx={12} fill={TUB_B} stroke={INK} strokeWidth={7} />
        <rect x={1010} y={TYB - 6} width={30} height={132} rx={12} fill={TUB_B} stroke={INK} strokeWidth={7} />
        {t > T4.plus - 0.3 ? (
          <g transform={`translate(560 ${TYB}) scale(${pop(t, T4.plus - 0.3)}) translate(-560 ${-TYB})`}>
            <Kinesin x0={560} y={TYB} n={Math.min(nK2, 4)} D={80} s={0.8} />
          </g>
        ) : null}
        {t > T4.otherEnd - 0.5 ? (
          <g transform={`translate(480 ${TYB}) scale(${pop(t, T4.otherEnd - 0.5)}) translate(-480 ${-TYB})`}>
            <Dynein x0={480} y={TYB} n={Math.min(nD2, 4)} D={80} s={0.95} />
          </g>
        ) : null}
        {t > T4.reads ? (
          <>
            <Arrow x0={760} y0={150} x1={980} y1={150} u={easeOutCubic(progress(t, T4.reads, T4.reads + 0.4))} color={GOLD} />
            <Arrow x0={320} y0={150} x1={100} y1={150} u={easeOutCubic(progress(t, T4.reads + 0.2, T4.reads + 0.6))} color={DYN} />
          </>
        ) : null}
      </Svg>
      <Tag t={t} t0={T4.answer} t1={T4.ends} x={540} y={90} size={60}>the answer is in the track</Tag>
      <Tag t={t} t0={T4.pieces} t1={T4.ends} x={540} y={760} size={50}>every piece points the same way</Tag>
      <Tag t={t} t0={T4.plus} x={1000} y={TYB + 250} size={150} color={GOLD}>+</Tag>
      <Tag t={t} t0={T4.otherEnd} x={80} y={TYB + 250} size={150} color={DYN}>−</Tag>
      <Tag t={t} t0={T4.ends + 0.2} t1={T4.sign - 0.1} x={540} y={90} size={56}>its two ends are different</Tag>
      <Tag t={t} t0={T4.sign} x={540} y={90} size={66} color={GOLD}>a one-way sign</Tag>
    </>
  );
};

// ================================================================================================ 5 What's in the bag?
export const S5: React.FC<P> = ({t}) => {
  const B = useBleedBox();
  const TY = 730;
  if (t < T5.straight - 0.1) {
    // the load: a sack, then a bubble, a bundle of instructions, and a whole mitochondrion
    const isMito = t > T5.mito - 0.1;
    const strain = isMito ? 1 : t < T5.bubble ? 0.7 : 0.15;
    const period = isMito ? 1.3 : t < T5.bubble ? 1.0 : 0.6;
    const n = walkN(t, T5.start - 0.6, period, 0.4);
    const g = gait(n, 80);
    const X0 = 200;
    const camX = Math.max(0, X0 + g.mid - 560);
    const tail = kinTail(X0, TY, n, 80, 1, 1, strain);
    const open = clamp01((t - T5.bubble + 0.1) / 0.35);
    const mitoS = pop(t, T5.mito - 0.1, 1.6);
    const mitoW = 680;
    return (
      <>
        <Cyto t={t} />
        <Svg>
          <g transform={`translate(${-camX} 0)`}>
            <Track x0={B[0] + camX} x1={B[2] + camX} y={TY} />
            <Kinesin x0={X0} y={TY} n={n} strain={strain}
              cargo={(x, y) => (
                <>
                  {t < T5.bubble + 0.3 ? <Sack x={x} y={y - 110} r={120} open={open} wob={wobble(t, T5.bag + 0.2, 6)} /> : null}
                  <Bubble x={x} y={y - 70} r={78} t={t} s={popOut(t, T5.bubble, T5.bundle)} />
                  <Bundle x={x} y={y - 90} r={105} t={t} s={popOut(t, T5.bundle, T5.mito - 0.1)} />
                </>
              )} />
          </g>
        </Svg>
        {isMito ? <Cutout sp={S.mito} x={tail.x - camX + 40} y={tail.y - 150} w={mitoW} pop={mitoS} sy={1 - 0.04 * Math.sin(t * 3)} /> : null}
        {t > T5.huge - 0.3 && t < T5.bubble ? <SweatDrop t={t} t0={T5.huge} t1={T5.bubble} x={tail.x - camX + 70} y={tail.y - 200} r={18} /> : null}
        {isMito ? <SweatDrop t={t} t0={T5.mito + 0.6} t1={T5.straight} x={tail.x - camX + 300} y={TY - 120} r={18} /> : null}
        {/* fuel pops out of the mitochondrion */}
        {t > T5.fuel - 0.1 && t < T5.bigger + 0.4 ? (
          <Svg>
            {[0, 1, 2].map((i) => {
              const u = clamp01((t - T5.fuel - i * 0.18) / 0.7);
              return u > 0 ? <Battery key={i} x={tail.x - camX + 40 + (i - 1) * 260 * u} y={tail.y - 160 - 90 * Math.sin(Math.PI * u)} w={90} s={1 - clamp01((t - T5.bigger) / 0.4)} rot={(i - 1) * 20 * u} /> : null;
            })}
          </Svg>
        ) : null}
        <Tag t={t} t0={T5.huge} t1={T5.bag - 0.1} x={540} y={90} size={64}>hauling something huge</Tag>
        <Tag t={t} t0={T5.bag} t1={T5.bubble - 0.1} x={540} y={90} size={66} color={GOLD}>{"what's in the bag?"}</Tag>
        <Tag t={t} t0={T5.bubble + 0.2} t1={T5.bundle - 0.1} x={540} y={90} size={60}>a bubble of proteins</Tag>
        <Tag t={t} t0={T5.bundle + 0.2} t1={T5.mito - 0.1} x={540} y={90} size={60}>instructions</Tag>
        <Tag t={t} t0={T5.mito + 0.1} t1={T5.fuel} x={540} y={56} size={60} color={GOLD}>a mitochondrion</Tag>
        <Tag t={t} t0={T5.fuel} t1={T5.bigger} x={540} y={56} size={56}>makes most of the fuel</Tag>
        <Tag t={t} t0={T5.bigger} x={540} y={56} size={56} color={GOLD}>many times bigger</Tag>
        {t > T5.bag - 0.3 ? (
          <DotRig t={t} x={110 - Math.min(camX, 0)} y={TY + 4} headR={44} shadow={false}
            swaps={[{at: 0, pose: 'dot_magnify'}, {at: T5.mito, pose: 'dot_surprised', style: 'squash'}]} />
        ) : null}
      </>
    );
  }
  // ---- inside a nerve cell: forward, stop, back, forward again; a running trace of where it is
  const path: [number, number][] = [
    [T5.watch, 0], [T5.fwd, 0], [T5.fwd + 0.9, 220], [T5.stops, 220], [T5.slides, 220], [T5.slides + 0.8, 110], [T5.fwd2, 110], [T5.fwd2 + 1.1, 380],
  ];
  const tug = t > T5.second - 0.1 && t < T5.add - 0.1;
  const late: [number, number][] = [
    [T5.add, 380], [T5.add + 0.8, 520], [T5.add + 1.2, 520], [T5.add + 1.7, 440], [T5.gets - 0.3, 440], [T5.gets + 0.6, 720],
    [T5.two, 720], [T5.two + 0.6, 790], [T5.two + 0.9, 790], [T5.two + 1.4, 860], [T5.back, 860], [T5.back + 0.5, 820],
  ];
  const all = [...path, ...late];
  const posAt = (tt: number) => {
    if (tt <= all[0][0]) return all[0][1];
    for (let i = 1; i < all.length; i++) {
      if (tt <= all[i][0]) return lerp(all[i - 1][1], all[i][1], easeInOutCubic((tt - all[i - 1][0]) / Math.max(0.001, all[i][0] - all[i - 1][0])));
    }
    return all[all.length - 1][1];
  };
  if (tug) {
    // close-up: kinesin pulls right, dynein pulls left, taking turns
    const TT = 760;
    const phase = Math.sin((t - T5.second) * 1.6);
    const shift = phase * 50;
    const nK = walkN(t, T5.second, 0.9, 0.35);
    const nD = walkN(t, T5.second + 0.45, 0.9, 0.4);
    return (
      <>
        <Cyto t={t} />
        <Svg>
          <Track x0={B[0]} x1={B[2]} y={TT} />
          <g transform={`translate(${shift} 0)`}>
            <Kinesin x0={660 - (nK % 2) * 80} y={TT} n={nK % 2} strain={0.6} lean={150} />
            <Dynein x0={460 + (nD % 2) * 100} y={TT} n={nD % 2} s={1.05} />
          </g>
        </Svg>
        <Cutout sp={S.mito} x={540 + shift} y={300} w={600} pop={pop(t, T5.second - 0.1)} />
        {t > T5.sci - 0.2 ? (
          <Svg>
            <Pictogram x={120} y={FLOOR} h={250} color={NAVY} coat scale={pop(t, T5.sci)} />
          </Svg>
        ) : null}
        <Tag t={t} t0={T5.sci + 0.2} x={120} y={540} size={90} color={GOLD}>?</Tag>
        <Tag t={t} t0={T5.second + 0.1} t1={T5.sci} x={540} y={56} size={56}>a second walker on board</Tag>
        <Tag t={t} t0={T5.dyn + 0.1} x={300} y={620} size={54} color={DYN}>dynein</Tag>
        <Tag t={t} t0={T5.dyn + 0.3} x={900} y={640} size={54} color={GOLD}>kinesin</Tag>
        <Tag t={t} t0={T5.sci} x={540} y={56} size={56}>how do they take turns?</Tag>
      </>
    );
  }
  const AX0 = 80;
  const mx = AX0 + 120 + posAt(t) * 0.9;
  const traceT0 = T5.watch;
  const traceT1 = T5.end;
  const traceX = (tt: number) => 130 + ((tt - traceT0) / (traceT1 - traceT0)) * 820;
  const traceY = (p: number) => 300 - (p / 900) * 190;
  const pts: string[] = [];
  for (let tt = traceT0; tt <= Math.min(t, traceT1); tt += 0.1) {
    pts.push(`${traceX(tt).toFixed(1)},${traceY(posAt(tt)).toFixed(1)}`);
  }
  return (
    <>
      <Cyto t={t} color="#F7DCD0" />
      <Svg>
        {/* the axon: a long tube from the cell body (left) to its tip (right) */}
        <rect x={B[0]} y={420} width={B[2] - B[0]} height={200} fill="#FFF0E8" />
        <line x1={B[0]} y1={420} x2={B[2]} y2={420} stroke={INK} strokeWidth={9} />
        <line x1={B[0]} y1={620} x2={B[2]} y2={620} stroke={INK} strokeWidth={9} />
        <circle cx={AX0 - 160} cy={520} r={190} fill="#FFF0E8" stroke={INK} strokeWidth={9} />
        <circle cx={AX0 - 190} cy={520} r={70} fill="#C9B6E4" stroke={INK} strokeWidth={7} />
        <rect x={AX0 - 12} y={426} width={60} height={188} fill="#FFF0E8" />
        <line x1={AX0} y1={590} x2={B[2]} y2={590} stroke={TUB_B} strokeWidth={14} />
        <line x1={AX0} y1={590} x2={B[2]} y2={590} stroke={INK} strokeWidth={3} strokeDasharray="20 20" />
        {/* the destination */}
        <line x1={1010} y1={430} x2={1010} y2={360} stroke={INK} strokeWidth={8} />
        <path d="M1010,360 L1070,378 L1010,396 Z" fill={RED} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        {/* the trace */}
        <rect x={110} y={90} width={860} height={240} rx={26} fill="#FFFFFF" stroke={INK} strokeWidth={7} />
        <line x1={130} y1={300} x2={950} y2={300} stroke={INK} strokeWidth={4} opacity={0.4} />
        {pts.length > 1 ? <path d={`M${pts.join(' L')}`} fill="none" stroke={ORANGE} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" /> : null}
        {pts.length > 1 ? <path d={`M${pts.join(' L')}`} fill="none" stroke={INK} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" opacity={0.6} /> : null}
        {t > T5.add + 0.2 ? (
          <line x1={traceX(T5.watch)} y1={traceY(0)} x2={traceX(T5.gets + 0.6)} y2={traceY(720)} stroke={INK} strokeWidth={6} strokeDasharray="14 12" opacity={clamp01((t - T5.add - 0.2) / 0.4)} />
        ) : null}
      </Svg>
      <Cutout sp={S.mito} x={mx} y={510} w={190} pop={pop(t, T5.straight - 0.1)} />
      <Tag t={t} t0={T5.nerve} t1={T5.second - 0.2} x={540} y={680} size={46}>inside a nerve cell</Tag>
      <Tag t={t} t0={T5.fwd} t1={T5.stops} x={mx} y={375} size={54} color={GOLD}>forward</Tag>
      <Tag t={t} t0={T5.stops} t1={T5.slides} x={mx} y={375} size={54}>stop</Tag>
      <Tag t={t} t0={T5.slides} t1={T5.fwd2} x={mx} y={375} size={54} color={ORANGE}>back</Tag>
      <Tag t={t} t0={T5.fwd2} t1={T5.second - 0.2} x={mx} y={375} size={54} color={GOLD}>forward</Tag>
      <Tag t={t} t0={T5.gets} x={880} y={680} size={50} color={GOLD}>it gets there</Tag>
      {t > T5.smooth - 0.3 ? (
        <DotRig t={t} x={260} y={FLOOR + 10} headR={46} shadow={false} swaps={[{at: 0, pose: 'dot_shrug'}, {at: T5.two - 0.05, pose: 'dot_two', style: 'squash'}]} />
      ) : null}
    </>
  );
};

// ================================================================================================ 6 You can't feel any of it
export const S6: React.FC<P> = ({t}) => {
  const B = useBleedBox();
  const D6 = {x: 430, y: FLOOR, r: 95};
  const palm = dotPoint('dot_hand', HAND[0], HAND[1], D6.x, D6.y, D6.r);
  const frozen = t > T6.hold + 0.2;
  const handShot = (k: number, tiny: boolean) => (
    <>
      <Paper />
      <Zoom fx={palm.x} fy={palm.y} k={k} cx={palm.x} cy={palm.y}>
        <Floor y={FLOOR} />
        <DotRig t={t} x={D6.x} y={D6.y} headR={D6.r} breathe={!frozen}
          swaps={[{at: 0, pose: 'dot_hand'}, {at: T6.listen - 0.05, pose: 'dot_listen', style: 'cut'}, {at: T6.there - 0.05, pose: 'dot_hand', style: 'cut'}]} />
        {tiny && t > T6.walking - 0.4 ? (
          <Svg>
            <g transform={`translate(${palm.x - 34} ${palm.y + 24}) scale(0.2) translate(${-palm.x} ${-palm.y})`} opacity={clamp01((t - T6.walking + 0.4) / 0.3)}>
              <Kinesin x0={palm.x} y={palm.y} n={walkN(t, T6.walking - 0.2, 0.45, 0.25)} />
            </g>
          </Svg>
        ) : null}
      </Zoom>
    </>
  );
  if (t < T6.every - 0.1) return handShot(lerp(1, 1.12, progress(t, T6.start - 0.6, T6.every)), false);
  if (t < T6.chain - 0.1) {
    // a busy montage: cells full of tracks, then the walkers themselves
    if (t < T6.packages - 0.1) {
      return (
        <>
          <Cyto t={t} color="#F4C3B0" drift={0.3} />
          {[0, 1, 2].map((r) =>
            [0, 1, 2].map((c) => {
              const cx = 190 + c * 350;
              const cy = 200 + r * 330;
              const u = pop(t, T6.every - 0.1 + (r * 3 + c) * 0.08);
              return (
                <div key={`${r}${c}`} style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1080, transformOrigin: `${cx}px ${cy}px`, transform: `scale(${u})`}}>
                  <Cell cx={cx} cy={cy} R={150} t={t + r + c}>
                    {Array.from({length: 6}, (_, i) => {
                      const f = ((t - T6.every) * 0.3 + rand(i + r * 7 + c)) % 1;
                      const p = rayPoint(cx, cy, 150, (i * 2 + r) % 14, i % 2 ? f : 1 - f);
                      return <circle key={i} cx={p.x} cy={p.y} r={7} fill={i % 2 ? GOLD : '#B9B3A6'} stroke={INK} strokeWidth={3} />;
                    })}
                  </Cell>
                </div>
              );
            }),
          )}
        </>
      );
    }
    if (t < T6.dragging - 0.1) {
      // walkers on one track: kinesins out with packages, dyneins back with worn-out parts
      const TY = 640;
      return (
        <>
          <Cyto t={t} />
          <Svg>
            <Track x0={B[0]} x1={B[2]} y={TY} />
            {[0, 1].map((i) => (
              <Dynein key={`d${i}`} x0={980 + i * 460} y={TY} n={t < T6.worn - 0.3 ? 0 : walkN(t, T6.worn - 0.3 + i * 0.2, 0.6, 0.3)} s={0.9}
                cargo={(x, y) => <Junk x={x} y={y - 40} r={44} s={pop(t, T6.worn - 0.2)} />} />
            ))}
            {[0, 1, 2].map((i) => (
              <Kinesin key={`k${i}`} x0={-60 + i * 330} y={TY} n={walkN(t, T6.packages - 0.4 + i * 0.15, 0.45, 0.26)} s={0.8} D={64}
                cargo={(x, y) => <Bubble x={x} y={y - 45} r={50} t={t + i} />} />
            ))}
          </Svg>
          <Tag t={t} t0={T6.packages} t1={T6.worn} x={540} y={90} size={60} color={GOLD}>packages out</Tag>
          <Tag t={t} t0={T6.worn} x={540} y={90} size={60}>worn-out parts back</Tag>
        </>
      );
    }
    if (t < T6.each - 0.1) {
      const p = 300 + 220 * Math.sin((t - T6.dragging) * 1.3) + (t - T6.dragging) * 40;
      return (
        <>
          <Cyto t={t} color="#F7DCD0" />
          <Svg>
            <rect x={B[0]} y={400} width={B[2] - B[0]} height={220} fill="#FFF0E8" />
            <line x1={B[0]} y1={400} x2={B[2]} y2={400} stroke={INK} strokeWidth={9} />
            <line x1={B[0]} y1={620} x2={B[2]} y2={620} stroke={INK} strokeWidth={9} />
            <line x1={B[0]} y1={590} x2={B[2]} y2={590} stroke={TUB_B} strokeWidth={14} />
          </Svg>
          <Cutout sp={S.mito} x={p} y={500} w={220} />
          <Cutout sp={S.mito} x={1250 - p * 0.9} y={510} w={180} flip />
          <Tag t={t} t0={T6.nerves} x={540} y={300} size={60}>along your nerves</Tag>
        </>
      );
    }
    // every single step burns a battery
    const TY = 700;
    const steps = [T6.each + 0.2, T6.each + 1.0, T6.fuel - 0.1, T6.fuel + 0.6, T6.single, T6.single + 0.6];
    const n = stepsN(t, steps, 0.28);
    return (
      <>
        <Cyto t={t} />
        <Svg>
          <Track x0={B[0]} x1={B[2]} y={TY} />
          <Kinesin x0={260} y={TY} n={n} cargo={(x, y) => <Bubble x={x} y={y - 62} r={70} t={t} />} />
          {steps.map((s, i) => {
            const gg = gait(stepsN(s - 0.2, steps, 0.28), 80);
            return <AtpDrop key={i} t={t} land={s - 0.2} x={260 + Math.max(gg.ax, gg.bx)} y={TY - 72} />;
          })}
        </Svg>
        <Tag t={t} t0={T6.single} x={540} y={90} size={60} color={GOLD}>one battery every step</Tag>
      </>
    );
  }
  if (t < T6.hand - 0.1) {
    // a chain of amino acids folds up into a shape with legs
    const fold = easeInOutCubic(progress(t, T6.folded - 0.1, T6.legs + 0.3));
    const solid = t > T6.legs + 0.25;
    const TY = 700;
    const N = 34;
    // target points along the kinesin outline (heads, necks, stalk, tail), matching Kinesin at n = 0
    const target = (i: number) => {
      const u = i / (N - 1);
      if (u < 0.15) { const a = (u / 0.15) * Math.PI * 2; return {x: 540 + Math.cos(a) * 30, y: TY - 26 + Math.sin(a) * 24}; }
      if (u < 0.3) { const a = ((u - 0.15) / 0.15) * Math.PI * 2; return {x: 620 + Math.cos(a) * 30, y: TY - 26 + Math.sin(a) * 24}; }
      if (u < 0.4) return {x: lerp(560, 580, (u - 0.3) / 0.1), y: lerp(TY - 60, TY - 118, (u - 0.3) / 0.1)};
      if (u < 0.88) return {x: lerp(580, 510, (u - 0.4) / 0.48), y: lerp(TY - 118, TY - 300, (u - 0.4) / 0.48)};
      return {x: 510 + ((u - 0.88) / 0.12 - 0.5) * 50, y: TY - 320};
    };
    const COLS = [RED, GOLD, '#7BC96F', BLUE, '#9C6ADE', ORANGE];
    return (
      <>
        <Cyto t={t} />
        <Svg>
          {t > T6.legs ? <Track x0={B[0]} x1={B[2]} y={TY} /> : null}
          {!solid
            ? Array.from({length: N}, (_, i) => {
                const chainX = 160 + i * 23;
                const chainY = 420 + Math.sin(i * 0.7 + t * 4) * 40;
                const p = target(i);
                const x = lerp(chainX, p.x, fold);
                const y = lerp(chainY, p.y, fold);
                return <circle key={i} cx={x} cy={y} r={15} fill={COLS[i % COLS.length]} stroke={INK} strokeWidth={5} />;
              })
            : null}
          {solid ? (
            <g transform={`translate(580 ${TY}) scale(${pop(t, T6.legs + 0.25)}) translate(-580 ${-TY})`}>
              <Kinesin x0={540} y={TY} n={walkN(t, T6.legs + 0.6, 0.6, 0.3)} />
            </g>
          ) : null}
        </Svg>
        <Tag t={t} t0={T6.amino} t1={T6.folded} x={540} y={200} size={56}>a chain of amino acids</Tag>
        <Tag t={t} t0={T6.legs} x={540} y={140} size={60} color={GOLD}>a shape with legs</Tag>
      </>
    );
  }
  // back to the hand, held still. Listen. Nothing. And still, something is walking in there.
  const k = lerp(1.12, 1.35, easeInOutCubic(progress(t, T6.hand, T6.hold + 0.2)));
  return handShot(k, true);
};

// the six chapters, in order
export const PARTS = [S1, S2, S3, S4, S5, S6];
