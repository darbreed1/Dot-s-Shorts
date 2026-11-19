// Voice sections + sound effects for "How long can a fish survive out of water?". Files are trimmed to their onset,
// so `at` = the hit; whooshes are placed by their peak (whoosh 0.44 s). New sounds this episode (public/sfx):
// rain (bed), car_pass (peak ~2.2 s), book_slam, gulp (peak 1.34 s after onset).
import type {Cue} from '../../kit/audio';
import {SECTIONS} from './timeline';
import {T1, T2, T3, T4, T5, T6, T7, T8} from './beats';

const fx = (f: string) => `sfx/${f}.wav`;
const WH = 0.44;
const c = (f: string, at: number, db: number): Cue => ({f: fx(f), at, db});
const pop = (at: number, db = -28) => c('pop', at, db);
const gulp = (at: number, db = -20) => c('gulp', at - 1.3, db);
/** a looping bed from t0 to t1 (file length L), faded in and out */
const bed = (f: string, t0: number, t1: number, db: number, L = 9.5): Cue[] => {
  const out: Cue[] = [];
  for (let at = t0; at < t1; at += L - 0.1) {
    const end = Math.min(t1, at + L);
    out.push({f: fx(f), at, db, until: end, keys: [[at, at === t0 ? -60 : db], [at + 0.4, db], [end - 0.4, db], [end, end === t1 ? -60 : db]]});
  }
  return out;
};

export const CUES: Cue[] = [
  ...SECTIONS.map((s): Cue => ({f: `fish-out-of-water/vo/s${String(s.n).padStart(2, '0')}.wav`, at: s.at, db: 0})),
  ...SECTIONS.slice(1).map((s): Cue => ({f: fx('whoosh'), at: s.at - 0.5 - WH, db: -31})),

  // 1 why fish suffocate in air
  ...[0, 6, 12, 18, 24].map((i) => pop(T1.start - 0.55 + i * 0.06, -30)),
  c('ting', T1.thirty, -27),
  c('splash', T1.pulled + 0.1, -22),
  c('slide_whistle_up', T1.pulled + 0.15, -30),
  ...[0, 1, 2].map((i) => c('boing', T1.still + 0.15 + i / 1.3, -30)),
  c('zing', T1.gills, -29),
  ...bed('underwater', T1.rows - 0.3, T1.lift + 1.4, -36, 11.5),
  c('pipe_gurgle', T1.lift, -28),
  c('creak', T1.collapsing, -26),
  c('book_slam', T1.book, -16),
  c('sad_wah', T1.reach + 0.3, -31),

  // 2 the pleco
  c('ting', T2.million, -28),
  c('pencil_scribble', T2.est, -26),
  ...bed('swamp_tone', T2.come - 0.5, T2.many, -34),
  gulp(T2.gulp + 0.3),
  c('drip', T2.swallow + 0.4, -28),
  c('shutter', T2.many, -30),
  c('zing', T2.lung, -29),
  c('chime', T2.breathes, -27),

  // 3 walking catfish
  ...bed('rain', T3.start - 0.5, T3.come, -30),
  c('mud_squelch', T3.wriggle, -29),
  c('car_pass', T3.hit - 1.7, -22),
  c('boing', T3.strange + 0.1, -32),
  c('whoosh', T3.come + 0.5 - WH + 0.2, -30),
  c('twitch', T3.bracing, -28),
  c('drip', T3.damp + 0.1, -28),
  c('shutter', T3.breathe, -30),
  c('inflate', T3.tree, -28),
  c('tap_one', T3.reach + 0.05, -24),
  c('tap_one', T3.reach + 1.1, -26),
  c('sad_wah', T3.drown + 0.1, -29),
  c('chime', T3.drownUnder + 0.4, -28),

  // 4 snakehead
  c('splash', T4.start + 0.2, -26),
  c('ting', T4.part, -30),
  c('boing', T4.rest, -31),
  c('shutter', T4.y2019, -30),
  c('scurry', T4.grass, -28),
  c('shutter', T4.out, -30),
  gulp(T4.gulping + 0.2),
  c('pencil_scribble', T4.team, -26),
  c('ting', T4.twenty, -28),
  c('drip', T4.moist + 0.1, -28),
  c('fizz', T4.co2, -30),
  c('splash', T4.so + 2.0, -24),
  c('chime', T4.bad, -28),

  // 5 mudskipper
  ...[0, 1, 2, 3].map((i) => c('mud_squelch', T5.start - 0.6 + i / 1.4 + 0.65, -31)),
  c('squeak', T5.blinks + 0.4, -30),
  c('waves', T5.high - 0.2, -30),
  c('mud_squelch', T5.low + 1.0, -28),
  pop(T5.kinds + 1),
  c('squeak', T5.blink + 0.2, -29),
  c('squeak', T5.pulling + 0.5, -30),
  c('bubbles', T5.chambers, -30),
  c('chime', T5.takes, -28),

  // 6 lungfish
  gulp(T6.start + 0.75, -22),
  c('ting', T6.lung, -29),
  c('ticking', T6.half, -30),
  c('sad_wah', T6.drowns + 0.2, -30),
  ...bed('desert_wind', T6.pool, T6.rains, -33, 9),
  c('mud_squelch', T6.burrows, -26),
  c('clay_squish', T6.slime, -27),
  c('creak', T6.hardens, -28),
  c('bubbles_mid', T6.opening, -32),
  ...bed('rain', T6.rains, T6.end + 1, -30),
  c('splash', T6.wakes + 0.3, -24),
  c('chime', T6.wraps, -27),

  // 7 rivulus
  c('ticking', T7.start - 0.5, -32),
  c('ting', T7.days, -28),
  c('zing', T7.rebuild + 0.4, -30),
  c('pipe_gurgle', T7.dry, -30),
  pop(T7.crab), pop(T7.coconut), pop(T7.cans),
  c('pencil_scribble', T7.biologist, -28),
  ...[0, 3, 6, 9, 12].map((i) => pop(T7.logs + i * 0.05, -31)),
  c('ticking', T7.lab, -32),
  c('ting', T7.days2 + 0.3, -28),
  c('chomp_one', T7.thin + 1.6, -26),
  c('creak', T7.collapse, -26),
  c('inflate', T7.mass, -28),
  c('pipe_gurgle', T7.back, -29),
  c('chime', T7.packs, -27),

  // 8 ending
  ...[0, 1, 2].map((i) => c('boing', T8.start + 0.2 + i / 1.3, -32)),
  ...[0, 1, 2, 3, 4, 5].map((i) => pop(T8.ones + i * 0.1 + 0.1, -30)),
  c('ting', T8.stomach, -30), c('ting', T8.tree, -30), c('ting', T8.lung, -30), c('ting', T8.skin, -30),
  c('squirt', T8.wet + 0.1, -26),
  c('squirt', T8.real, -28),
  c('squirt', T8.damp + 0.2, -27),
  c('chime', T8.damp + 1.4, -27),
];
