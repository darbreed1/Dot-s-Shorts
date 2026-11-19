import React from 'react';
import {Swap} from '../../kit/Dot';
import {DrawnCircle, Glow, MotionTicks, SweatDrop} from '../../kit/effects/small';
import {Pictogram} from '../../kit/effects/Pictogram';
import {T1, T2, T3, T4} from './beats';
import {
  Arrow, Backdrop, Book, Bubble, Card, Counter, Cross, Cutout, FDot, Fish, GOLD, Gill, INK, MUD, O2, O2Dot, PINK, RED, Rain, RisingBubbles, Tag, W,
  WATER, Water, WorldSvg, clamp01, ease, fishPt, lerp, popIn, rand,
} from './parts';

// Chapters 1-4. Each chapter is a list of shots switched on voice cues; every shot is moving from its first frame.

const sw = (...a: [number, string, Swap['style']?][]): Swap[] => a.map(([at, pose, style = 'squash']) => ({at, pose, style}));

// ================================================================================================ 1. gills
const Jar: React.FC<{x: number; y: number; w: number; h: number; water?: boolean; children?: React.ReactNode}> = ({x, y, w, h, water, children}) => (
  <div style={{position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, borderRadius: '30px 30px 60px 60px', border: `${W}px solid ${INK}`, boxSizing: 'border-box', background: water ? WATER : 'rgba(255,255,255,0.55)', overflow: 'hidden'}}>
    {children}
  </div>
);

export const Part1: React.FC<{t: number}> = ({t}) => {
  const T = T1;
  if (t < T.rows) {
    const jars = t < T.pulled;
    const lifted = ease(t, T.pulled, T.pulled + 0.9);
    return (
      <>
        <Backdrop color="#CFEAF6" ground={880} groundColor="#E9D8B4" />
        {jars ? (
          <>
            <Jar x={300} y={470} w={380} h={560}>
              {Array.from({length: 30}, (_, i) => (
                <O2Dot key={i} x={40 + (i % 5) * 70 + (Math.floor(i / 5) % 2) * 30} y={60 + Math.floor(i / 5) * 80 + Math.sin(t * 2 + i) * 6} r={26} pop={popIn(t, T.start - 0.55 + i * 0.06)} />
              ))}
            </Jar>
            <Jar x={780} y={470} w={380} h={560} water>
              <O2Dot x={190} y={300 + Math.sin(t * 2) * 8} r={26} pop={popIn(t, T.start + 0.9)} />
            </Jar>
            <Tag t={t} t0={T.start - 0.3} x={300} y={140} size={70}>AIR</Tag>
            <Tag t={t} t0={T.start - 0.1} x={780} y={140} size={70}>WATER</Tag>
            <Tag t={t} t0={T.thirty} x={540} y={470} size={130} color={GOLD} rot={-6}>×30</Tag>
          </>
        ) : (
          <>
            {/* the fish lifted out of its bowl, oxygen everywhere around it */}
            <Water t={t} top={600} bottom={740} x0={300} x1={780} />
            <div style={{position: 'absolute', left: 290, top: 580, width: 500, height: 170, border: `${W}px solid ${INK}`, borderTop: 'none', borderRadius: '0 0 120px 120px', boxSizing: 'border-box'}} />
            {Array.from({length: 18}, (_, i) => (
              <O2Dot key={i} x={120 + rand(i * 3) * 840 + Math.sin(t * 1.3 + i) * 14} y={120 + rand(i * 7 + 1) * 560 + Math.cos(t * 1.1 + i) * 12} r={24} pop={popIn(t, T.surrounded + i * 0.04)} />
            ))}
            <Fish k="goldfish" t={t} x={540} y={lerp(670, 400, lifted)} w={420} mode={t > T.still ? 'flop' : 'swim'} />
            <SweatDrop t={t} t0={T.still + 0.2} t1={T.problem} x={640} y={330} r={22} />
            {t >= T.problem ? (
              <>
                <Tag t={t} t0={T.gills} x={340} y={240} size={80} color={GOLD}>GILLS</Tag>
                <Arrow t={t} t0={T.gills} x0={360} y0={290} x1={fishPt('goldfish', 540, 400, 420, 1250, 560).x} y1={fishPt('goldfish', 540, 400, 420, 1250, 560).y - 10} />
              </>
            ) : null}
            <FDot t={t} x={920} y={870} h={290} swaps={sw([T.start, 'dot_surprised'], [T.problem, 'dot_shrug'], [T.gills, 'dot_point', 'turn'])} />
          </>
        )}
      </>
    );
  }
  // gill close-up, then the book next to it
  const book = t >= T.pages;
  const water = 1 - ease(t, T.lift, T.lift + 1.4);
  const open = 1 - ease(t, T.collapsing, T.collapsing + 0.9);
  const gx = book ? lerp(540, 360, ease(t, T.pages, T.pages + 0.6)) : 540;
  const gw = book ? lerp(820, 600, ease(t, T.pages, T.pages + 0.6)) : 820;
  const bookOpen = t < T.close ? open : lerp(Math.max(open, 0.55), 0, ease(t, T.book - 0.15, T.book + 0.12));
  const surf = t >= T.surface && t < T.notThat;
  return (
    <>
      <Backdrop color="#F3E6CF" />
      <Card x={540} y={470} w={1020} h={760} color="#FFFDF7" />
      <Gill t={t} x={gx} y={500} w={gw} open={open} water={water} flow={t > T.flows ? 1 : 0} o2={t > T.slips || t > T.notThat ? 1 : 0} />
      <Tag t={t} t0={T.rows} t1={T.pages} x={540} y={150} size={58}>thin plates</Tag>
      <Tag t={t} t0={T.packed} t1={T.pages} x={540} y={225} size={50} color={RED}>blood vessels</Tag>
      {book ? (
        <>
          <div style={{position: 'absolute', left: 690, top: 330 + (1 - water) * 300, width: 300, height: Math.max(0, 420 - (1 - water) * 300), background: WATER, opacity: 0.8, borderTop: water > 0.02 ? `5px solid ${INK}` : 'none'}} />
          <Book x={840} y={740} h={260} open={bookOpen} />
        </>
      ) : null}
      {surf ? (
        <>
          <Tag t={t} t0={T.surface} x={540} y={140} size={58}>surface</Tag>
          <div style={{position: 'absolute', left: 540, top: 225, width: 240, height: 70, transform: `translate(-50%, -50%) scaleX(${lerp(1, 0.08, ease(t, T.surface + 0.4, T.surface + 1.6))})`, background: GOLD, border: `${W}px solid ${INK}`, borderRadius: 20}} />
        </>
      ) : null}
      <Tag t={t} t0={T.reach} x={360} y={150} size={58}>can't reach it</Tag>
      <FDot t={t} x={980} y={880} h={230} shadow={false} swaps={sw([T.rows, 'dot_magnify'], [T.lift, 'dot_surprised'], [T.reach, 'dot_droop'])} />
    </>
  );
};

// ================================================================================================ 2. pleco
const Phone: React.FC<{x: number; y: number; w: number; h: number; children?: React.ReactNode}> = ({x, y, w, h, children}) => (
  <div style={{position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, borderRadius: 54, background: '#2A2E3A', border: `${W}px solid ${INK}`, boxSizing: 'border-box', padding: 22}}>
    <div style={{position: 'relative', width: '100%', height: '100%', borderRadius: 34, background: '#E9E1CF', overflow: 'hidden'}}>{children}</div>
  </div>
);

export const Part2: React.FC<{t: number}> = ({t}) => {
  const T = T2;
  if (t < T.come) {
    return (
      <>
        <Backdrop color="#D9E7C8" />
        <Phone x={430} y={420} w={440} h={660}>
          <div style={{position: 'absolute', left: 0, right: 0, top: 330, height: 330, background: '#C9B48E'}} />
          <Fish k="pleco" t={t} x={198} y={310} w={370} mode="flop" />
          {/* a simple play triangle, no platform branding */}
          <div style={{position: 'absolute', left: 24, top: 24, width: 0, height: 0, borderTop: '22px solid transparent', borderBottom: '22px solid transparent', borderLeft: `36px solid ${RED}`}} />
        </Phone>
        <Counter t={t} t0={T.start - 0.55} t1={T.million + 0.4} a={940000} b={1000000} x={430} y={800} size={58} suffix=" views" color="#FFFFFF" tShow={T.start - 0.55} />
        <Tag t={t} t0={T.number} x={430} y={60} size={70} color={GOLD} rot={Math.sin(t * 9) * 4 * (t < T.pleco ? 1 : 0)}>30 HOURS?</Tag>
        <Tag t={t} t0={T.pleco} t1={T.often} x={760} y={300} size={60}>pleco</Tag>
        <Cross t={t} t0={T.est} x={430} y={60} w={340} h={80} />
        <Tag t={t} t0={T.est + 0.3} x={760} y={200} size={48} color={RED}>not established</Tag>
        <FDot t={t} x={880} y={880} h={320} swaps={sw([T.start, 'dot_surprised'], [T.number, 'dot_scratch'], [T.pleco, 'dot_point', 'turn'], [T.often, 'dot_scratch'], [T.what, 'dot_magnify'])} />
      </>
    );
  }
  if (t < T.many) {
    // a murky swamp with little oxygen; the pleco rises to gulp air and swallows it
    const up = ease(t, T.gulp - 0.6, T.gulp + 0.4) * (1 - ease(t, T.swallow + 0.2, T.swallow + 1.2));
    const py = lerp(640, 360, up);
    const mouth = fishPt('pleco', 520, py, 520, 1700, 600);
    return (
      <>
        <Backdrop color="#C4D7A4" ground={880} groundColor={MUD} />
        <Water t={t} top={300} bottom={880} murky />
        {Array.from({length: 8}, (_, i) => (
          <O2Dot key={i} x={120 + i * 115} y={500 + Math.sin(t + i) * 30 + rand(i) * 200} r={20} pop={t < T.low ? 1 : 1 - clamp01((t - T.low - i * 0.15) / 0.3)} />
        ))}
        <Fish k="pleco" t={t} x={520} y={py} w={520} mode="swim" />
        {t > T.gulp ? <Bubble x={lerp(mouth.x + 20, fishPt('pleco', 520, py, 520, 1000, 600).x, ease(t, T.swallow, T.swallow + 0.8))} y={lerp(mouth.y - 30, fishPt('pleco', 520, py, 520, 1000, 600).y, ease(t, T.swallow, T.swallow + 0.8))} r={30} pop={popIn(t, T.gulp)} /> : null}
        <Tag t={t} t0={T.low} t1={T.gulp} x={540} y={200} size={56}>low oxygen</Tag>
        <Tag t={t} t0={T.gulp} x={540} y={200} size={56}>gulp</Tag>
      </>
    );
  }
  // x-ray of the stomach
  const st = fishPt('pleco', 470, 500, 900, 950, 640);
  const grow = lerp(0.75, 1.15, ease(t, T.enlarged, T.enlarged + 0.7));
  const veins = ease(t, T.blood, T.blood + 0.8);
  return (
    <>
      <Backdrop color="#24364A" />
      <Fish k="pleco" t={t} x={470} y={500} w={900} mode="still" opacity={0.92} />
      <WorldSvg box={[st.x - 250, st.y - 180, st.x + 250, st.y + 180]}>
        <ellipse cx={st.x} cy={st.y} rx={150 * grow} ry={92 * grow} fill={PINK} stroke={INK} strokeWidth={W} opacity={0.95} />
        {Array.from({length: 5}, (_, i) => {
          const a = -0.9 + i * 0.45;
          const d = `M ${st.x} ${st.y} Q ${st.x + Math.cos(a) * 60} ${st.y + Math.sin(a) * 30 - 20} ${st.x + Math.cos(a) * 130 * grow} ${st.y + Math.sin(a) * 70 * grow}`;
          return <path key={i} d={d} fill="none" stroke={RED} strokeWidth={6} strokeLinecap="round" strokeDasharray="400" strokeDashoffset={400 * (1 - veins)} />;
        })}
      </WorldSvg>
      <Bubble x={st.x - 30} y={st.y - 10} r={46} pop={popIn(t, T.many)} />
      {t > T.passes
        ? Array.from({length: 6}, (_, i) => {
            const u = ((t - T.passes) * 0.6 + i / 6) % 1;
            return <O2Dot key={i} x={st.x - 30 + Math.cos(i) * 140 * u} y={st.y - 10 + Math.sin(i * 1.7) * 70 * u} r={16} label={false} pop={Math.sin(u * Math.PI)} />;
          })
        : null}
      <Tag t={t} t0={T.many} x={st.x} y={st.y + 190} size={60} color={GOLD}>stomach</Tag>
      <Tag t={t} t0={T.lung} x={st.x} y={180} size={64}>≈ lung</Tag>
      <Arrow t={t} t0={T.backup} x0={160} y0={760} x1={st.x - 110} y1={st.y + 100} color="#FFFFFF" curve={0.2} />
      <Tag t={t} t0={T.backup} x={120} y={800} size={50}>air</Tag>
      <Arrow t={t} t0={T.food} x0={st.x + 260} y0={780} x1={st.x + 80} y1={st.y + 100} color={GOLD} curve={-0.2} />
      <Tag t={t} t0={T.food} x={st.x + 300} y={820} size={50} color={GOLD}>food</Tag>
      <FDot t={t} x={950} y={890} h={260} shadow={false} swaps={sw([T.many, 'dot_magnify'], [T.breathes, 'dot_aha'])} />
      <Glow t={t} t0={T.breathes} t1={T.end + 2} x={st.x} y={st.y} r={260} color="255, 220, 120" strength={0.35} />
    </>
  );
};

// ================================================================================================ 3. walking catfish
const Road: React.FC<{t: number}> = ({t}) => (
  <>
    <div style={{position: 'absolute', left: -2000, top: 560, width: 5000, height: 220, background: '#4B4F5C', borderTop: `${W}px solid ${INK}`, borderBottom: `${W}px solid ${INK}`}} />
    {Array.from({length: 30}, (_, i) => (
      <div key={i} style={{position: 'absolute', left: -2000 + i * 170, top: 664, width: 90, height: 12, borderRadius: 6, background: '#F5E7A8'}} />
    ))}
  </>
);

export const Part3: React.FC<{t: number}> = ({t}) => {
  const T = T3;
  if (t < T.come) {
    const lights = ease(t, T.hit - 0.3, T.hit + 0.5) * (1 - ease(t, T.hit + 2.2, T.hit + 3));
    const rush = ease(t, T.hit, T.hit + 1.6);
    return (
      <>
        <Backdrop color="#2D3452" ground={780} groundColor="#3D6B45" />
        <div style={{position: 'absolute', left: -2000, top: 480, width: 5000, height: 82, background: '#3D6B45'}} />
        <Road t={t} />
        <Rain t={t} box={[-500, -100, 1600, 900]} n={50} />
        {[0, 1, 2].map((i) => {
          const born = i === 0 ? T.start - 0.6 : T.groups + i * 0.3;
          const x = -120 + (t - born) * 95 + rush * 500 - i * 260;
          return t > born ? <Fish key={i} k="walkcat" t={t} x={x} y={640 + i * 30 - 30} w={360} mode="wriggle" seed={i} /> : null;
        })}
        <Glow t={t} t0={T.hit - 0.3} t1={T.hit + 3} x={-100} y={640} r={700} color="255, 230, 140" strength={0.7 * lights} />
        <FDot t={t} x={920} y={900} h={250} swaps={sw([T.start, 'dot_lookup'], [T.hit, 'dot_scared'], [T.strange, 'dot_scratch'])} />
      </>
    );
  }
  if (t < T.walk) {
    return (
      <>
        <Backdrop color="#CFE9F5" />
        <Tag t={t} t0={T.come} x={260} y={300} size={58}>Southeast Asia</Tag>
        <Arrow t={t} t0={T.come + 0.5} x0={300} y0={360} x1={790} y1={360} curve={-0.35} />
        <Tag t={t} t0={T.florida} x={820} y={300} size={58} color={GOLD}>Florida</Tag>
        <Tag t={t} t0={T.florida + 0.6} x={820} y={420} size={48}>since the 1960s</Tag>
        <Fish k="walkcat" t={t} x={540} y={640} w={560} mode="swim" />
      </>
    );
  }
  if (t < T.rely) {
    const xray = t >= T.breathe;
    const cx = 520, cy = 560, cw = 820;
    const tree = fishPt('walkcat', cx, cy, cw, 1180, 170);
    const grow = ease(t, T.tree, T.tree + 1);
    return (
      <>
        <Backdrop color={xray ? '#24364A' : '#BEE3F2'} ground={xray ? undefined : 680} groundColor="#8CC46E" />
        <Fish k="walkcat" t={t} x={cx} y={cy} w={cw} mode={xray ? 'still' : 'wriggle'} />
        {!xray ? (
          <>
            <MotionTicks t={t} times={[T.walk, T.walk + 0.6, T.swinging, T.swinging + 0.5]} x={cx - 380} y={cy} r={60} />
            <DrawnCircle t={t} t0={T.bracing} t1={T.bracing + 0.6} x={fishPt('walkcat', cx, cy, cw, 1450, 520).x} y={fishPt('walkcat', cx, cy, cw, 1450, 520).y} r={80} color={GOLD} />
            {t > T.damp ? Array.from({length: 7}, (_, i) => <Bubble key={i} x={cx - 300 + i * 95} y={cy - 60 + Math.sin(i) * 25} r={12} pop={popIn(t, T.damp + i * 0.08)} />) : null}
            <FDot t={t} x={960} y={900} h={230} swaps={sw([T.walk, 'dot_magnify'], [T.clumsy, 'dot_shrug'])} />
          </>
        ) : (
          <>
            <WorldSvg box={[tree.x - 160, tree.y - 200, tree.x + 160, tree.y + 80]}>
              {[[-1, 0.6], [1, 0.6], [-0.5, 1], [0.5, 1], [0, 1.2]].map(([dx, dy], i) => (
                <g key={i}>
                  <path d={`M ${tree.x} ${tree.y + 40} L ${tree.x + dx * 90 * grow} ${tree.y + 40 - dy * 130 * grow}`} stroke={INK} strokeWidth={22} strokeLinecap="round" />
                  <path d={`M ${tree.x} ${tree.y + 40} L ${tree.x + dx * 90 * grow} ${tree.y + 40 - dy * 130 * grow}`} stroke={RED} strokeWidth={10} strokeLinecap="round" />
                  <circle cx={tree.x + dx * 90 * grow} cy={tree.y + 40 - dy * 130 * grow} r={16 * grow} fill={PINK} stroke={INK} strokeWidth={5} />
                </g>
              ))}
            </WorldSvg>
            <Tag t={t} t0={T.tree} x={tree.x} y={tree.y - 250} size={54} color={GOLD}>a little tree</Tag>
            <Tag t={t} t0={T.lung} x={540} y={900} size={56}>works like a lung</Tag>
            {t > T.lung ? Array.from({length: 4}, (_, i) => {
              const u = ((t - T.lung) * 0.7 + i / 4) % 1;
              const m = fishPt('walkcat', cx, cy, cw, 1760, 260);
              return <O2Dot key={i} x={lerp(m.x + 120, tree.x, u)} y={lerp(m.y - 80, tree.y - 40, u)} r={18} label={false} pop={Math.sin(u * Math.PI)} />;
            }) : null}
          </>
        )}
      </>
    );
  }
  // a lid on the water: it can't reach the surface. Then land vs water.
  const split = t >= T.walkLand;
  if (!split) {
    const bump = Math.abs(Math.sin((t - T.reach) * 3)) * 40 * (t > T.reach ? 1 : 0);
    return (
      <>
        <Backdrop color="#E6EEF2" />
        <div style={{position: 'absolute', left: 140, top: 200, width: 800, height: 660, border: `${W}px solid ${INK}`, borderTop: 'none', boxSizing: 'border-box', background: WATER}} />
        <div style={{position: 'absolute', left: 120, top: lerp(-200, 182, ease(t, T.reach - 0.3, T.reach + 0.3)), width: 840, height: 40, background: '#9AA3AE', border: `${W}px solid ${INK}`, borderRadius: 12}} />
        <Fish k="walkcat" t={t} x={540} y={lerp(560, 300, ease(t, T.rely, T.rely + 1)) + bump} w={480} mode="swim" />
        <SweatDrop t={t} t0={T.drown - 0.3} t1={T.walkLand} x={680} y={250} r={22} />
        <FDot t={t} x={990} y={900} h={220} swaps={sw([T.rely, 'dot_lookup'], [T.drown, 'dot_scared'])} />
      </>
    );
  }
  return (
    <>
      <Backdrop color="#CFE9F5" ground={700} groundColor="#8CC46E" />
      <div style={{position: 'absolute', left: 560, top: -400, width: 2000, height: 2000, background: WATER, borderLeft: `${W}px solid ${INK}`}} />
      <div style={{position: 'absolute', left: 560, top: 180, width: 2000, height: 34, background: '#9AA3AE', border: `${W}px solid ${INK}`}} />
      <Fish k="walkcat" t={t} x={280} y={630} w={380} mode="wriggle" />
      <Fish k="walkcat" t={t} x={800} y={420} w={380} mode="swim" />
      <Tag t={t} t0={T.walkLand} x={280} y={420} size={62} color={GOLD}>walks</Tag>
      <Tag t={t} t0={T.drownUnder} x={800} y={620} size={62} color={RED}>drowns</Tag>
    </>
  );
};

// ================================================================================================ 4. snakehead
export const Part4: React.FC<{t: number}> = ({t}) => {
  const T = T4;
  if (t < T.y2019) {
    const climb = ease(t, T.start - 0.6, T.part + 1.5);
    return (
      <>
        <Backdrop color="#CFEAF6" ground={620} groundColor={'#8CC46E'} />
        <Water t={t} top={600} bottom={1400} x0={-1200} x1={380} />
        <Fish k="snakehead" t={t} x={lerp(240, 600, climb)} y={lerp(700, 580, climb)} w={460} mode={climb > 0.4 ? 'row' : 'swim'} rot={lerp(-10, 0, climb)} />
        <Tag t={t} t0={T.part} x={330} y={200} size={66} color="#A8E07A">true</Tag>
        <Tag t={t} t0={T.rest} x={680} y={300} size={60} color={GOLD} rot={-4}>exaggerated</Tag>
        <Tag t={t} t0={T.asia} x={330} y={420} size={46}>East Asia</Tag>
        <Tag t={t} t0={T.invasive} x={680} y={420} size={46}>invasive in the US</Tag>
        <FDot t={t} x={940} y={870} h={270} swaps={sw([T.start, 'dot_lookup'], [T.part, 'dot_point'], [T.rest, 'dot_shrug', 'turn'])} />
      </>
    );
  }
  if (t < T.out) {
    const race = ease(t, T.grass, T.grass + 3.5);
    return (
      <>
        <Backdrop color="#EAF2F7" ground={880} groundColor="#C9CED6" />
        <Tag t={t} t0={T.y2019} x={540} y={110} size={80} color={GOLD}>2019</Tag>
        <Pictogram x={110} y={860} h={240} color="#5B7BB5" coat hold="pencil" scale={popIn(t, T.put)} />
        <div style={{position: 'absolute', left: 200, top: 360, width: 860, height: 110, background: '#7FBF5E', border: `${W}px solid ${INK}`, borderRadius: 24}} />
        {Array.from({length: 20}, (_, i) => <div key={i} style={{position: 'absolute', left: 215 + i * 42, top: 340, width: 8, height: 34, background: '#5E9E45', borderRadius: 4}} />)}
        <div style={{position: 'absolute', left: 200, top: 620, width: 860, height: 110, background: '#F2F4F7', border: `${W}px solid ${INK}`, borderRadius: 24}} />
        <Fish k="snakehead" t={t} x={lerp(330, 900, race)} y={400} w={260} mode="row" />
        <Fish k="snakehead" t={t} x={lerp(330, 560, race)} y={660} w={260} mode="row" seed={2} />
        <MotionTicks t={t} times={[T.rowed, T.rowed + 0.5, T.rowed + 1]} x={lerp(330, 900, race) - 150} y={400} r={40} />
        <Tag t={t} t0={T.grass} x={640} y={280} size={50}>grass: faster</Tag>
        <Tag t={t} t0={T.grass + 0.5} x={640} y={800} size={50}>smooth: slower</Tag>
      </>
    );
  }
  if (t < T.found) {
    const cx = 500, cy = 520, cw = 860;
    const ch = fishPt('snakehead', cx, cy, cw, 1340, 200);
    const mouth = fishPt('snakehead', cx, cy, cw, 1790, 330);
    const g = ease(t, T.gulping, T.gulping + 0.9);
    return (
      <>
        <Backdrop color="#24364A" />
        <Fish k="snakehead" t={t} x={cx} y={cy} w={cw} mode="still" />
        <div style={{position: 'absolute', left: ch.x - 70, top: ch.y - 55, width: 140, height: 110, borderRadius: '50%', background: PINK, border: `${W}px solid ${INK}`, transform: `scale(${popIn(t, T.out)})`}} />
        {t > T.gulping && t < T.howLong + 1 ? <Bubble x={lerp(mouth.x + 60, ch.x, g)} y={lerp(mouth.y - 40, ch.y, g)} r={34} pop={1 - clamp01((t - T.howLong) / 0.5)} /> : null}
        <Tag t={t} t0={T.out} t1={T.howLong} x={ch.x} y={ch.y - 150} size={50}>air chamber</Tag>
        <Tag t={t} t0={T.often} x={300} y={150} size={70}>4 days?</Tag>
        <Cross t={t} t0={T.team} x={300} y={150} w={300} h={80} />
        <Tag t={t} t0={T.twenty} x={720} y={150} size={70} color={GOLD}>up to 20 hours</Tag>
        <Tag t={t} t0={T.moist} x={720} y={240} size={46}>if it stays moist</Tag>
        {t > T.moist ? Array.from({length: 6}, (_, i) => <Bubble key={i} x={cx - 250 + i * 100} y={cy - 40 + Math.sin(i) * 20} r={12} pop={popIn(t, T.moist + i * 0.08)} />) : null}
      </>
    );
  }
  const leave = ease(t, T.co2 + 0.6, T.so + 2.2);
  const arc = Math.sin(leave * Math.PI) * 140;
  return (
    <>
      <Backdrop color="#CFEAF6" ground={560} groundColor="#8CC46E" />
      <Water t={t} top={560} bottom={1000} x0={-1200} x1={420} murky />
      <Water t={t} top={560} bottom={1000} x0={720} x1={2200} />
      <Tag t={t} t0={T.salty} x={120} y={680} size={44}>salty</Tag>
      <Tag t={t} t0={T.acidic} x={300} y={760} size={44}>acidic</Tag>
      <Tag t={t} t0={T.co2} x={150} y={860} size={44}>CO₂</Tag>
      <Fish k="snakehead" t={t} x={lerp(200, 880, leave)} y={lerp(680, 700, leave) - arc} w={300} mode={leave > 0.05 && leave < 0.95 ? 'row' : 'swim'} />
      <Tag t={t} t0={T.bad} x={200} y={420} size={58} color={RED}>bad water</Tag>
      <FDot t={t} x={570} y={570} h={220} swaps={sw([T.found, 'dot_magnify'], [T.so, 'dot_point', 'turn'], [T.bad, 'dot_aha'])} />
    </>
  );
};

export {Cutout};
