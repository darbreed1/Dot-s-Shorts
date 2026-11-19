import React from 'react';
import {Swap} from '../../kit/Dot';
import {Glow, SweatDrop} from '../../kit/effects/small';
import {Pictogram} from '../../kit/effects/Pictogram';
import {Zzz} from '../../kit/effects/Zzz';
import {T5, T6, T7, T8} from './beats';
import {
  Backdrop, Bubble, Card, Counter, FDot, Fish, FishKey, GOLD, Gill, INK, MUD, MUD_DARK, O2, O2Dot, PINK, RED, Rain, RisingBubbles, Tag, W, WATER,
  Water, WorldSvg, clamp01, ease, fishPt, lerp, popIn, rand,
} from './parts';

const sw = (...a: [number, string, Swap['style']?][]): Swap[] => a.map(([at, pose, style = 'squash']) => ({at, pose, style}));

// ================================================================================================ 5. mudskipper
/** Mudskipper with eye-cup blinks: mud-coloured cups rise over both eyes while blink > 0. */
const Skipper: React.FC<{t: number; x: number; y: number; w: number; blink: number; hop?: number; cheek?: number; flip?: boolean}> = ({t, x, y, w, blink, hop = 0, cheek = 0, flip = false}) => {
  const yy = y - hop;
  const eyes = [[1589, 110], [1393, 133]].map(([ex, ey]) => fishPt('mudskipper', x, yy, w, ex, ey, flip));
  const s = w / 1800;
  const ch = fishPt('mudskipper', x, yy, w, 1630, 420, flip);
  return (
    <>
      <Fish k="mudskipper" t={t} x={x} y={yy} w={w} mode="still" flip={flip} />
      {cheek > 0 ? (
        <div style={{position: 'absolute', left: ch.x - 110 * s * 1.6, top: ch.y - 90 * s * 1.6, width: 220 * s * 1.6, height: 180 * s * 1.6, borderRadius: '50%', background: WATER, border: `${Math.max(4, 14 * s)}px solid ${INK}`, opacity: 0.9, transform: `scale(${cheek})`}}>
          <div style={{position: 'absolute', left: '22%', top: '18%', width: '34%', height: '34%', borderRadius: '50%', background: 'rgba(240,250,255,0.9)', border: `${Math.max(3, 10 * s)}px solid ${INK}`}} />
        </div>
      ) : null}
      {blink > 0.01
        ? eyes.map((e, i) => {
            const rx = 80 * s, ry = 100 * s;
            const hh = 2 * ry * blink;
            return <div key={i} style={{position: 'absolute', left: e.x - rx, top: e.y + ry - hh, width: rx * 2, height: hh, background: '#8C7A63', border: `${Math.max(4, 12 * s)}px solid ${INK}`, borderRadius: `${rx}px ${rx}px ${rx * 0.4}px ${rx * 0.4}px`, boxSizing: 'border-box'}} />;
          })
        : null}
    </>
  );
};
const blinkAt = (t: number, times: readonly number[]) => Math.max(0, ...times.map((b) => (t > b && t < b + 0.5 ? Math.sin(((t - b) / 0.5) * Math.PI) : 0)));

export const Part5: React.FC<{t: number}> = ({t}) => {
  const T = T5;
  if (t < T.live) {
    const hopPhase = ((t - T.start + 0.6) * 1.4) % 1;
    const hop = Math.sin(hopPhase * Math.PI) * 90;
    const x = lerp(160, 640, ease(t, T.start - 0.6, T.blinks + 0.4));
    return (
      <>
        <Backdrop color="#BFE6F2" ground={650} groundColor={MUD} />
        <Skipper t={t} x={x} y={600} w={420} hop={t < T.blinks ? hop : 0} blink={blinkAt(t, [T.blinks + 0.25, T.blinks + 1.6])} />
        <FDot t={t} x={930} y={880} h={280} swaps={sw([T.start, 'dot_lookup'], [T.way, 'dot_magnify'])} />
      </>
    );
  }
  if (t < T.kinds) {
    const tide = t < T.low ? ease(t, T.high - 0.3, T.high + 0.8) : 1 - ease(t, T.low - 0.2, T.low + 1);
    const out = ease(t, T.low + 0.6, T.low + 1.6);
    return (
      <>
        <Backdrop color="#BFE6F2" ground={650} groundColor={MUD} />
        <div style={{position: 'absolute', left: 300, top: 650, width: 180, height: 260, background: MUD_DARK, borderRadius: '90px 90px 20px 20px', border: `${W}px solid ${INK}`}} />
        <Skipper t={t} x={lerp(390, 620, out)} y={lerp(860, 600, out)} w={300} blink={0} hop={out > 0 && out < 1 ? Math.sin(out * Math.PI) * 60 : 0} />
        <div style={{position: 'absolute', left: -2000, top: 650, width: 5000, height: 600, background: MUD, opacity: out < 0.3 ? 1 : 0}} />
        {/* the burrow mouth stays visible over the mud cover */}
        <div style={{position: 'absolute', left: 300, top: 640, width: 180, height: 40, background: MUD_DARK, borderRadius: '50%', border: `${W}px solid ${INK}`}} />
        {tide > 0.01 ? <Water t={t} top={lerp(900, 300, tide)} /> : null}
        {t > T.low + 1.6 ? <div style={{position: 'absolute', left: 820 + Math.sin(t * 7) * 40, top: 420 + Math.cos(t * 5) * 30, width: 22, height: 22, borderRadius: '50%', background: INK}} /> : null}
        <Tag t={t} t0={T.high} t1={T.low} x={540} y={160} size={60}>high tide</Tag>
        <Tag t={t} t0={T.low} x={540} y={160} size={60}>low tide</Tag>
      </>
    );
  }
  if (t < T.noLids) {
    const u = ease(t, T.kinds, T.kinds + 1.2);
    const a = 270 * u;
    const r = 260;
    const rad = (d: number) => ((d - 90) * Math.PI) / 180;
    const big = a > 180 ? 1 : 0;
    return (
      <>
        <Backdrop color="#BFE6F2" />
        <WorldSvg box={[540 - r - 20, 470 - r - 20, 540 + r + 20, 470 + r + 20]}>
          <circle cx={540} cy={470} r={r} fill={WATER} stroke={INK} strokeWidth={W} />
          {a > 0.5 ? <path d={`M 540 470 L ${540 + r * Math.cos(rad(0))} ${470 + r * Math.sin(rad(0))} A ${r} ${r} 0 ${big} 1 ${540 + r * Math.cos(rad(a))} ${470 + r * Math.sin(rad(a))} Z`} fill={MUD} stroke={INK} strokeWidth={W} strokeLinejoin="round" /> : null}
        </WorldSvg>
        <Tag t={t} t0={T.kinds + 1} x={430} y={520} size={70} color={GOLD}>¾ land</Tag>
        <Tag t={t} t0={T.kinds + 1.3} x={650} y={320} size={44}>water</Tag>
      </>
    );
  }
  if (t < T.breathe) {
    return (
      <>
        <Backdrop color="#BFE6F2" ground={820} groundColor={MUD} />
        <Skipper t={t} x={180} y={640} w={1200} blink={blinkAt(t, [T.blink, T.pulling + 0.3, T.pulling + 1.6])} />
        <Tag t={t} t0={T.noLids} x={540} y={120} size={56}>no eyelids</Tag>
      </>
    );
  }
  const leave = ease(t, T.so + 0.3, T.end + 0.6);
  const cheek = popIn(t, T.chambers) * (t > T.tight && t < T.tight + 0.4 ? 0.9 : 1);
  return (
    <>
      <Backdrop color="#BFE6F2" ground={760} groundColor={MUD} />
      <Skipper t={t} x={lerp(560, 820, leave)} y={600} w={640} blink={0} cheek={cheek} hop={leave > 0 && leave < 1 ? Math.abs(Math.sin(leave * Math.PI * 3)) * 70 : 0} />
      {t < T.chambers
        ? Array.from({length: 8}, (_, i) => {
            const u = ((t - T.skin) * 0.5 + i / 8) % 1;
            const tx = 260 + i * 60, ty = 560;
            return t > T.skin ? <O2Dot key={i} x={tx} y={lerp(260, ty, u)} r={18} label={false} pop={Math.sin(u * Math.PI)} /> : null;
          })
        : null}
      <Tag t={t} t0={T.skin} t1={T.chambers} x={540} y={130} size={52}>skin, mouth, throat</Tag>
      <Tag t={t} t0={T.wet} t1={T.chambers} x={540} y={210} size={46} color={GOLD}>while wet</Tag>
      <Tag t={t} t0={T.carry} t1={T.so} x={540} y={130} size={52}>carries water</Tag>
      <Tag t={t} t0={T.bubble} t1={T.so} x={540} y={210} size={46}>and a bubble of air</Tag>
      <FDot t={t} x={110} y={870} h={230} swaps={sw([T.breathe, 'dot_magnify'], [T.takes, 'dot_aha'])} />
    </>
  );
};

// ================================================================================================ 6. lungfish
const Cocoon: React.FC<{t: number; x: number; y: number; slime: number; hard: number; tube: number; crack: number}> = ({t, x, y, slime, hard, tube, crack}) => (
  <>
    {tube > 0 ? (
      <>
        <div style={{position: 'absolute', left: x + 120, top: lerp(y - 60, 560, tube), width: 40, height: Math.max(0, y - 60 - lerp(y - 60, 560, tube)), background: '#5A3F28', border: `${W}px solid ${INK}`, borderBottom: 'none'}} />
        {[0, 1, 2].map((i) => {
          const u = ((t * 0.5 + i / 3) % 1) * tube;
          return <Bubble key={i} x={x + 140} y={lerp(y - 80, 580, u)} r={10} pop={Math.sin(u * Math.PI)} />;
        })}
      </>
    ) : null}
    {slime > 0 ? (
      <div style={{position: 'absolute', left: x - 270, top: y - 150, width: 540, height: 300, borderRadius: '50%', transform: `scale(${slime}) rotate(${crack * 6}deg)`, opacity: 1 - crack, background: hard > 0.5 ? 'rgba(160,120,70,0.35)' : 'rgba(170,220,140,0.45)', border: `${lerp(6, 18, hard)}px solid ${hard > 0.5 ? '#7A5A34' : '#79B860'}`, boxSizing: 'border-box'}} />
    ) : null}
  </>
);

export const Part6: React.FC<{t: number}> = ({t}) => {
  const T = T6;
  if (t < T.pool) {
    const gulp = ((t - T.start + 0.6) % 6) / 6;
    const up = Math.sin(Math.min(1, gulp * 2.2) * Math.PI);
    const fy = lerp(640, 320, up);
    const mouth = fishPt('lungfish', 380, fy, 560, 1780, 200);
    const lung = fishPt('lungfish', 380, fy, 560, 1000, 300);
    return (
      <>
        <Backdrop color="#F4DFA6" />
        <Water t={t} top={300} bottom={900} x0={-1200} x1={720} />
        <div style={{position: 'absolute', left: 720, top: 520, width: 2000, height: 900, background: '#C8A16C', borderTop: `${W}px solid ${INK}`, borderLeft: `${W}px solid ${INK}`, borderRadius: '40px 0 0 0'}} />
        <Fish k="lungfish" t={t} x={380} y={fy} w={560} mode="swim" rot={-up * 12} />
        {t > T.lung ? <div style={{position: 'absolute', left: lung.x - 90, top: lung.y - 40, width: 180, height: 80, borderRadius: '50%', background: PINK, border: `${W}px solid ${INK}`, transform: `scale(${popIn(t, T.lung)})`}} /> : null}
        {up > 0.85 ? <Bubble x={mouth.x + 10} y={mouth.y - 50} r={22} /> : null}
        <Tag t={t} t0={T.lung} x={lung.x} y={lung.y + 110} size={50} color={GOLD}>lung</Tag>
        <Tag t={t} t0={T.half} x={360} y={120} size={60}>air every half hour</Tag>
        <FDot t={t} x={900} y={530} h={260} swaps={sw([T.start, 'dot_surprised'], [T.reason, 'dot_scratch'], [T.half, 'dot_watch'], [T.drowns, 'dot_scared'])} />
      </>
    );
  }
  // cut-away: drought, burrow, cocoon, rain
  const level = t < T.rains ? lerp(300, 560, ease(t, T.pool, T.pool + 2)) : lerp(560, 260, ease(t, T.rains + 0.3, T.rains + 2.2));
  const dig = ease(t, T.burrows, T.burrows + 1.4);
  const wake = ease(t, T.wakes, T.wakes + 2);
  const fx = lerp(lerp(420, 440, dig), 560, wake), fy = lerp(lerp(460, 760, dig), 380, wake);
  const curl = dig * (1 - wake);
  const rain = t > T.rains ? 1 : 0;
  return (
    <>
      <Backdrop color={t < T.rains ? '#F6D89A' : '#B9CBD8'} />
      {t < T.rains ? <div style={{position: 'absolute', left: 880, top: 70, width: 140, height: 140, borderRadius: '50%', background: GOLD, border: `${W}px solid ${INK}`}} /> : null}
      <Rain t={t} box={[-400, -100, 1500, 560]} on={rain} n={45} />
      <Water t={t} top={level} bottom={560 + 6} x1={806} />
      <div style={{position: 'absolute', left: -2000, top: 560, width: 5000, height: 1000, background: '#B38A5A', borderTop: `${W}px solid ${INK}`}} />
      <div style={{position: 'absolute', left: 800, top: 470, width: 2000, height: 900, background: '#C8A16C', borderTop: `${W}px solid ${INK}`, borderLeft: `${W}px solid ${INK}`, borderRadius: '40px 0 0 0'}} />
      {t > T.pool + 1.5 && t < T.rains + 1
        ? [180, 420, 760, 900].map((x, i) => <div key={i} style={{position: 'absolute', left: x, top: 562, width: 6, height: 60, background: INK, transform: `rotate(${(i % 2 ? 1 : -1) * 18}deg)`, transformOrigin: 'top'}} />)
        : null}
      <Cocoon t={t} x={440} y={760} slime={ease(t, T.slime, T.slime + 0.8)} hard={ease(t, T.hardens, T.hardens + 0.6)} tube={ease(t, T.opening, T.opening + 0.8) * (1 - wake)} crack={ease(t, T.wakes - 0.2, T.wakes + 0.4)} />
      <Fish k="lungfish" t={t} x={fx} y={fy} w={lerp(520, 440, curl)} mode={curl > 0.5 ? 'still' : 'swim'} rot={curl * 20} sy={lerp(1, 0.85, curl)} />
      <Zzz t={t} x={560} y={680} t0={T.slows} t1={T.rains} size={56} />
      <Tag t={t} t0={T.stay} t1={T.rains} x={300} y={140} size={64}>months...</Tag>
      <Tag t={t} t0={T.years} t1={T.rains} x={640} y={240} size={64} color={GOLD}>2 years or more</Tag>
      <Tag t={t} t0={T.needs} x={300} y={140} size={60}>needs air</Tag>
      <Tag t={t} t0={T.cant} x={700} y={140} size={60} color={GOLD}>keeps water</Tag>
      {t > T.so ? <FDot t={t} x={940} y={470} h={240} swaps={sw([T.so, 'dot_point'], [T.wraps, 'dot_aha'])} /> : null}
    </>
  );
};

// ================================================================================================ 7. rivulus
const Log: React.FC<{t: number; x: number; y: number; w: number; h: number; fish: number}> = ({t, x, y, w, h, fish}) => (
  <>
    <div style={{position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, borderRadius: h / 2, background: '#8B5E3C', border: `${W}px solid ${INK}`, boxSizing: 'border-box'}} />
    <div style={{position: 'absolute', left: x - w / 2 + 40, top: y - h / 2 + 34, width: w - 80, height: h - 68, borderRadius: h / 2, background: '#4A3020', border: `${W}px solid ${INK}`, boxSizing: 'border-box'}} />
    {Array.from({length: 14}, (_, i) => (
      <Fish key={i} k="rivulus" t={t} x={x - w / 2 + 120 + (i % 7) * ((w - 220) / 6)} y={y - 40 + Math.floor(i / 7) * 80} w={150} mode="swim" seed={i} flip={i % 3 === 0} pop={popIn(t, fish + i * 0.05)} />
    ))}
  </>
);

export const Part7: React.FC<{t: number}> = ({t}) => {
  const T = T7;
  if (t < T.mangrove) {
    return (
      <>
        <Backdrop color="#D6EEDC" />
        <Card x={300} y={330} w={360} h={300} />
        <Counter t={t} t0={T.start - 0.55} t1={T.days} a={0} b={66} x={300} y={300} size={130} />
        <Tag t={t} t0={T.start - 0.4} x={300} y={420} size={50}>days</Tag>
        <Fish k="rivulus" t={t} x={330} y={620} w={330} mode="flop" />
        <div style={{position: 'absolute', left: 165, top: 700, width: 330, height: 24, background: GOLD, border: `5px solid ${INK}`, borderRadius: 6}} />
        <Tag t={t} t0={T.start} x={330} y={770} size={44}>about a finger long</Tag>
        <Tag t={t} t0={T.rebuild + 0.4} x={760} y={150} size={60} color={GOLD}>rebuilds its gills</Tag>
        <FDot t={t} x={800} y={880} h={340} swaps={sw([T.start, 'dot_hand'], [T.rebuild, 'dot_surprised'])} />
      </>
    );
  }
  if (t < T.biologist) {
    const dry = ease(t, T.dry, T.dry + 1.2);
    const spots: [number, string, number][] = [[T.crab, 'crab burrow', 220], [T.coconut, 'coconut', 540], [T.cans, 'can', 860]];
    return (
      <>
        <Backdrop color="#D6EEDC" ground={720} groundColor={MUD} />
        {[100, 380, 700, 980].map((x, i) => (
          <WorldSvg key={i} box={[x - 160, 200, x + 160, 760]}>
            <path d={`M ${x - 120} 730 Q ${x - 80} 420 ${x} 300 Q ${x + 80} 420 ${x + 120} 730`} fill="none" stroke={INK} strokeWidth={34} strokeLinecap="round" />
            <path d={`M ${x - 120} 730 Q ${x - 80} 420 ${x} 300 Q ${x + 80} 420 ${x + 120} 730`} fill="none" stroke="#8B6A44" strokeWidth={18} strokeLinecap="round" />
            <ellipse cx={x} cy={240} rx={150} ry={80} fill="#5FA35A" stroke={INK} strokeWidth={W} />
          </WorldSvg>
        ))}
        <Water t={t} top={lerp(560, 760, dry)} bottom={760} />
        {spots.map(([at, name, x], i) => {
          const p = popIn(t, at);
          if (p <= 0) return null;
          return (
            <React.Fragment key={i}>
              {i === 0 ? <div style={{position: 'absolute', left: x - 90, top: 690, width: 180, height: 70, borderRadius: '50%', background: MUD_DARK, border: `${W}px solid ${INK}`, transform: `scale(${p})`}} /> : null}
              {i === 1 ? <div style={{position: 'absolute', left: x - 100, top: 640, width: 200, height: 120, borderRadius: '0 0 100px 100px', background: '#7A5232', border: `${W}px solid ${INK}`, transform: `scale(${p})`}} /> : null}
              {i === 2 ? <div style={{position: 'absolute', left: x - 110, top: 660, width: 220, height: 100, borderRadius: 30, background: '#B8C2CC', border: `${W}px solid ${INK}`, transform: `scale(${p}) rotate(-4deg)`}} /> : null}
              <Fish k="rivulus" t={t} x={x} y={670} w={170} mode="swim" pop={p} seed={i} />
              <Tag t={t} t0={at} x={x} y={560} size={42}>{name}</Tag>
            </React.Fragment>
          );
        })}
      </>
    );
  }
  if (t < T.skin) {
    const lab = t >= T.lab;
    const thin = t > T.thin ? lerp(1, 0.72, ease(t, T.thin, T.thin + 0.5)) : 1;
    return (
      <>
        <Backdrop color={lab ? '#EAF2F7' : '#D6EEDC'} />
        {!lab ? (
          <>
            <Log t={t} x={540} y={480} w={880} h={340} fish={T.logs} />
            <Pictogram x={140} y={900} h={250} color="#5B7BB5" hold="pencil" scale={popIn(t, T.biologist)} />
            <Tag t={t} t0={T.logs} x={540} y={170} size={60}>dozens inside</Tag>
          </>
        ) : (
          <>
            <Card x={300} y={330} w={380} h={320} />
            <Counter t={t} t0={T.lab} t1={T.days2 + 0.3} a={0} b={66} x={300} y={300} size={130} />
            <Tag t={t} t0={T.lab} x={300} y={430} size={50}>days</Tag>
            <Fish k="rivulus" t={t} x={600} y={720} w={420} mode={t > T.thin ? 'swim' : 'flop'} sy={thin} />
            {t > T.thin + 0.6 ? <div style={{position: 'absolute', left: 860 - (t - T.thin - 0.6) * 160, top: 700, width: 70, height: 16, borderRadius: 8, background: '#C94F4F', border: `4px solid ${INK}`, opacity: t > T.thin + 2 ? 0 : 1}} /> : null}
            <Tag t={t} t0={T.thin} x={760} y={560} size={52} color={GOLD}>thin, hungry</Tag>
          </>
        )}
      </>
    );
  }
  // skin breathing, then the gill trick
  const gills = t >= T.most;
  const water = t < T.week ? 1 - ease(t, T.collapse - 0.6, T.collapse + 0.2) : ease(t, T.back, T.back + 1);
  const open = t < T.week ? 1 - ease(t, T.collapse, T.collapse + 0.8) : 0.85;
  const cells = t < T.week ? 0 : ease(t, T.mass, T.mass + 1.4) * (1 - ease(t, T.back + 0.4, T.back + 1.6));
  return (
    <>
      <Backdrop color={gills ? '#F3E6CF' : '#D6EEDC'} />
      {!gills ? (
        <>
          <Fish k="rivulus" t={t} x={520} y={520} w={760} mode="swim" />
          {Array.from({length: 8}, (_, i) => {
            const u = ((t - T.skin) * 0.5 + i / 8) % 1;
            return <O2Dot key={i} x={240 + i * 80} y={lerp(220, 500, u)} r={18} label={false} pop={Math.sin(u * Math.PI)} />;
          })}
          <Tag t={t} t0={T.skin} x={540} y={140} size={56}>through the skin</Tag>
        </>
      ) : (
        <>
          <Card x={540} y={470} w={1020} h={760} color="#FFFDF7" />
          <Gill t={t} x={540} y={500} w={820} open={open} water={water} cells={cells} flow={water > 0.6 ? 1 : 0} />
          <Tag t={t} t0={T.most} t1={T.week} x={540} y={150} size={56}>most fish</Tag>
          <Tag t={t} t0={T.week} t1={T.back} x={540} y={150} size={56} color={GOLD}>rivulus, after a week</Tag>
          <Tag t={t} t0={T.back} x={540} y={150} size={56}>back in water</Tag>
          <FDot t={t} x={980} y={880} h={230} shadow={false} swaps={sw([T.most, 'dot_magnify'], [T.mass, 'dot_surprised'], [T.packs, 'dot_aha'])} />
        </>
      )}
    </>
  );
};

// ================================================================================================ 8. ending
const LINEUP: [FishKey, string, number, number][] = [
  ['pleco', 'stomach', 200, 330], ['walkcat', 'tree organ', 540, 330], ['lungfish', 'lung', 880, 330],
  ['snakehead', 'air chamber', 200, 640], ['mudskipper', 'skin', 540, 640], ['rivulus', 'skin', 880, 640],
];

export const Part8: React.FC<{t: number}> = ({t}) => {
  const T = T8;
  if (t < T.ones) {
    return (
      <>
        <Backdrop color="#CFEAF6" ground={760} groundColor="#E9D8B4" />
        <Fish k="goldfish" t={t} x={540} y={600} w={380} mode="flop" />
        <SweatDrop t={t} t0={T.most} t1={T.ones} x={640} y={500} r={22} />
        <Tag t={t} t0={T.start - 0.3} x={540} y={200} size={70}>how long?</Tag>
        <Tag t={t} t0={T.most} x={540} y={300} size={56} color={GOLD}>not long</Tag>
      </>
    );
  }
  const organs = [T.stomach, T.tree, T.lung, T.lung, T.skin, T.skin];
  const names = [T.pleco, T.walkcat, T.lung2, T.snake, T.mud, T.riv];
  const spray = t >= T.wet;
  return (
    <>
      <Backdrop color="#CFEAF6" />
      {LINEUP.map(([k, organ, x, y], i) => {
        const hi = t > names[i] && t < names[i] + 0.6 ? 1 + 0.12 * Math.sin(((t - names[i]) / 0.6) * Math.PI) : 1;
        return (
          <React.Fragment key={k}>
            <Card x={x} y={y} w={310} h={270} pop={popIn(t, T.ones + i * 0.1)} color="#FFF8EC" />
            <Fish k={k} t={t} x={x} y={y - 20} w={250 * hi} mode="swim" seed={i} pop={popIn(t, T.ones + i * 0.1 + 0.1)} />
            <Tag t={t} t0={organs[i] + (i === 3 ? 0.3 : i === 5 ? 0.25 : 0)} x={x} y={y + 95} size={46} color={GOLD}>{organ}</Tag>
            {t > T.weak && !spray ? <SweatDrop t={t} t0={T.weak + i * 0.1} t1={T.wet} x={x + 90} y={y - 80} r={14} /> : null}
          </React.Fragment>
        );
      })}
      <Tag t={t} t0={T.weak} t1={T.real} x={540} y={90} size={56}>same weak spot</Tag>
      <Tag t={t} t0={T.real} x={540} y={90} size={60} color={GOLD}>stay damp</Tag>
      {spray ? (
        <>
          {Array.from({length: 40}, (_, i) => {
            const u = ((t - T.wet) * 0.9 + rand(i)) % 1;
            return <div key={i} style={{position: 'absolute', left: lerp(860, 120 + rand(i * 3) * 820, u), top: lerp(820, 200 + rand(i * 5) * 520, u), width: 14, height: 14, borderRadius: '50%', background: O2, border: `3px solid ${INK}`, opacity: Math.sin(u * Math.PI)}} />;
          })}
          <FDot t={t} x={960} y={900} h={260} swaps={sw([T.wet, 'dot_spray'])} />
          <Glow t={t} t0={T.damp} t1={T.end + 3} x={540} y={480} r={520} color="190, 232, 255" strength={0.3} />
        </>
      ) : null}
    </>
  );
};
