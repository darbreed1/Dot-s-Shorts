// Voice sections + sound effects for "Something is walking inside you". Files are trimmed to their onset, so `at` =
// the hit; whooshes are placed by their peak (whoosh 0.44 s). Inside a cell there is a soft watery bed; every step
// the walkers take is a tiny tap (so the limp in chapter 3 can be heard). Chapter 6 ends in real silence.
import type {Cue} from '../../kit/audio';
import {SECTIONS} from './timeline';
import {STEP2_PUSH, STEP2_TAKE, STEPS1, STEPS2A, STEPS3A, STEPS3LAB, T1, T2, T3, T4, T5, T6} from './beats';
import {stepTimes} from './parts';

const fx = (f: string) => `sfx/${f}.wav`;
const pop = (at: number, db = -27): Cue => ({f: fx('pop'), at, db});
const W = 0.44;
const taps = (times: readonly number[], db = -33): Cue[] => times.map((at, i) => ({f: fx('tap_one'), at: at + 0.22, db: db - (i % 2) * 2}));
/** a watery bed inside a cell from t0 to t1, faded in and out */
const bed = (t0: number, t1: number, db = -38): Cue[] => {
  const out: Cue[] = [];
  for (let at = t0; at < t1; at += 11.5) {
    const end = Math.min(t1, at + 11.6);
    out.push({f: fx('underwater'), at, db, until: end, keys: [[at, at === t0 ? -60 : db], [at + 0.4, db], [end - 0.4, end === t1 ? db : db], [end, end === t1 ? -60 : db]]});
  }
  return out;
};

export const CUES: Cue[] = [
  ...SECTIONS.map((s): Cue => ({f: `walking-proteins/vo/s${String(s.n).padStart(2, '0')}.wav`, at: s.at, db: 0})),
  ...SECTIONS.slice(1).map((s): Cue => ({f: fx('whoosh'), at: s.at - 0.5 - W, db: -31})),

  // 1 something is walking: the hand, the dive into skin, a cell, a track; kinesin's parts; the slow step
  {f: fx('ting'), at: T1.walking + 0.1, db: -30},
  pop(T1.fig + 0.05),
  {f: fx('time_warp'), at: T1.zoom, db: -30},
  {f: fx('whoosh'), at: T1.skin + 0.3 - W, db: -30},
  {f: fx('whoosh'), at: T1.cell + 0.75 - W, db: -30},
  ...bed(T1.cell + 0.6, T1.end + 0.6),
  {f: fx('slide_whistle_up'), at: T1.web, db: -32},
  {f: fx('ting'), at: T1.tracks + 0.1, db: -29},
  {f: fx('whoosh'), at: T1.on + 0.45 - W, db: -30},
  pop(T1.kin - 0.05, -25),
  pop(T1.tail),
  {f: fx('clay_squish'), at: T1.grabs + 0.28, db: -28},
  pop(T1.stalk),
  pop(T1.feet),
  {f: fx('squeak'), at: T1.heads + 0.05, db: -30},
  {f: fx('chime'), at: T1.one + 0.1, db: -32},
  {f: fx('slide_whistle_up'), at: T1.other + 0.2, db: -33},
  {f: fx('tap_one'), at: T1.lands + 0.25, db: -28},
  {f: fx('tap_one'), at: T1.swap + 0.42, db: -29},
  ...taps(STEPS1.filter((s) => s < T1.end + 0.5)),

  // 2 one step, one battery: steps with a click for every battery; the ruler zoom; the six-second wait
  ...bed(T2.start - 0.6, T2.but),
  ...taps([...STEPS2A, STEP2_PUSH, STEP2_TAKE]),
  ...STEPS2A.filter((s) => s > T2.battery - 0.2).map((s): Cue => ({f: fx('shutter'), at: s - 0.25 + 0.12, db: -30})),
  pop(T2.batteryIs, -26),
  {f: fx('shutter'), at: T2.grabs + 0.32, db: -26},
  {f: fx('zing'), at: STEP2_PUSH, db: -30},
  {f: fx('shutter'), at: T2.break2 + 0.22, db: -27},
  {f: fx('whoosh'), at: T2.but - 0.05 - W, db: -30},
  pop(T2.but),
  pop(T2.nmIs),
  {f: fx('sad_wah'), at: T2.help + 0.2, db: -34},
  {f: fx('time_warp'), at: T2.mm, db: -31},
  {f: fx('time_warp'), at: T2.hair, db: -31},
  {f: fx('ting'), at: T2.tenK + 0.1, db: -29},
  {f: fx('watch_tap'), at: T2.time + 0.3, db: -26},
  {f: fx('slide_whistle_up'), at: T2.nails - 0.2, db: -33},
  {f: fx('ticking'), at: T2.wait, db: -27, until: T2.wait + 6.1, loop: true},
  {f: fx('tap_one'), at: T2.wait + 6.1, db: -27},
  {f: fx('ting'), at: T2.wait + 6.15, db: -25},

  // 3 it limps: the limp is heard as fast-slow taps; the two ideas; the lab
  ...bed(T3.start - 0.6, T3.argued),
  ...taps(STEPS3A, -31),
  pop(T3.years),
  pop(T3.years + 0.2),
  {f: fx('squeak'), at: T3.argued + 0.05, db: -31},
  pop(T3.walked - 0.15),
  pop(T3.or - 0.05),
  {f: fx('boing'), at: T3.inch + 0.1, db: -32},
  {f: fx('whoosh'), at: T3.y2003 - 0.05 - W, db: -30},
  ...bed(T3.y2003 - 0.2, T3.cant - 0.3),
  {f: fx('space_hum'), at: T3.laser - 0.2, db: -36, until: T3.cant - 0.3, keys: [[T3.laser - 0.2, -50], [T3.laser + 0.2, -36], [T3.cant - 0.6, -36], [T3.cant - 0.3, -55]]},
  ...taps(STEPS3LAB, -30),
  ...[T3.fast1, T3.slow1, T3.fast2, T3.slow2].map((at, i): Cue => ({f: fx('pop'), at, db: i % 2 ? -25 : -28})),
  {f: fx('ting'), at: T3.limps2 + 0.1, db: -28},
  {f: fx('whoosh'), at: T3.cant - 0.25 - W, db: -30},
  {f: fx('chime'), at: T3.walks + 0.05, db: -27},

  // 4 the one going backwards: passing walkers, the cell's two-way traffic, the one-way track
  ...bed(T4.start - 0.6, T4.end + 0.6),
  ...taps(stepTimes(T4.start - 0.7, T4.inside - 0.2, 0.5), -33),
  ...taps(stepTimes(T4.start - 0.6, T4.inside - 0.2, 0.66), -35),
  {f: fx('whoosh'), at: T4.inside - 0.05 - W, db: -30},
  {f: fx('zing'), at: T4.out + 0.1, db: -31},
  {f: fx('slide_down'), at: T4.back + 0.1, db: -33},
  {f: fx('whoosh'), at: T4.ride - 0.05 - W, db: -30},
  pop(T4.ride, -25),
  pop(T4.bigger - 0.05),
  ...taps(stepTimes(T4.centre, T4.centre + 4 * 0.7, 0.7), -32),
  ...taps(stepTimes(T4.same - 0.2, T4.same - 0.2 + 3 * 0.6, 0.6), -33),
  {f: fx('squeak'), at: T4.know + 0.2, db: -31},
  pop(T4.neither + 0.2),
  pop(T4.neither + 0.4),
  {f: fx('whoosh'), at: T4.answer - 0.05 - W, db: -30},
  {f: fx('ting'), at: T4.point + 0.1, db: -30},
  pop(T4.plus, -25),
  pop(T4.otherEnd, -25),
  {f: fx('chime'), at: T4.sign, db: -27},

  // 5 what's in the bag? the sack, the bubble, the bundle, the huge mitochondrion; the stop-start trip
  ...bed(T5.start - 0.6, T5.end + 0.6),
  ...taps(stepTimes(T5.start - 0.6, T5.bubble, 1.0), -32),
  ...taps(stepTimes(T5.bubble, T5.mito - 0.1, 0.6), -33),
  ...taps(stepTimes(T5.mito, T5.straight - 0.1, 1.3), -30),
  {f: fx('creak'), at: T5.huge, db: -36, until: T5.bag},
  {f: fx('paper_rustle'), at: T5.bag + 0.2, db: -32, until: T5.bubble},
  {f: fx('velcro_rip'), at: T5.bubble - 0.1, db: -34, until: T5.bubble + 0.5},
  pop(T5.bubble + 0.05, -25),
  {f: fx('bubbles_mid'), at: T5.bubble + 0.2, db: -36},
  pop(T5.bundle, -25),
  {f: fx('boing'), at: T5.mito - 0.05, db: -26},
  {f: fx('creak'), at: T5.mito + 0.4, db: -34, until: T5.straight},
  ...[0, 1, 2].map((i): Cue => pop(T5.fuel + i * 0.18, -29)),
  {f: fx('whoosh'), at: T5.straight - 0.05 - W, db: -30},
  {f: fx('zing'), at: T5.fwd, db: -31},
  {f: fx('tap_one'), at: T5.stops, db: -28},
  {f: fx('slide_down'), at: T5.slides, db: -32},
  {f: fx('zing'), at: T5.fwd2, db: -31},
  {f: fx('whoosh'), at: T5.second - 0.05 - W, db: -30},
  {f: fx('ratchet'), at: T5.second + 0.3, db: -36, until: T5.add - 0.2},
  pop(T5.sci + 0.1),
  {f: fx('whoosh'), at: T5.add - 0.05 - W, db: -31},
  {f: fx('ting'), at: T5.gets + 0.6, db: -26},
  pop(T5.two, -27),

  // 6 you can't feel any of it: the busy montage, then the hand held still, and silence
  ...bed(T6.every - 0.2, T6.hand),
  {f: fx('bubbles'), at: T6.every, db: -36},
  ...taps(stepTimes(T6.packages - 0.4, T6.dragging - 0.1, 0.45), -34),
  ...taps(stepTimes(T6.worn - 0.3, T6.dragging - 0.1, 0.6), -36),
  ...[T6.each + 0.2, T6.each + 1.0, T6.fuel - 0.1, T6.fuel + 0.6, T6.single, T6.single + 0.6].flatMap((s): Cue[] => [
    {f: fx('shutter'), at: s - 0.2 + 0.12, db: -30},
    {f: fx('tap_one'), at: s + 0.22, db: -32},
  ]),
  {f: fx('clay_squish'), at: T6.folded + 0.2, db: -30},
  {f: fx('ting'), at: T6.legs + 0.3, db: -28},
  {f: fx('whoosh'), at: T6.hand - 0.05 - W, db: -32},
  // the last line: a few very faint taps from the tiny walker in the palm
  ...taps(stepTimes(T6.walking - 0.2, T6.end + 1.2, 0.45), -40),
];
