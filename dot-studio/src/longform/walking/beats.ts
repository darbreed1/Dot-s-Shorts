// Beat times (absolute long-form seconds) for every chapter, read off the voice (cue = start of a phrase), plus the
// walkers' step schedules, so the pictures (sections.tsx) and the sounds (cues.ts) hit the same moments.
import {cue, cueEnd, secEnd, secStart, stepTimes} from './parts';

const c = (n: number) => (p: string, nth = 1) => cue(n, p, nth);

const c1 = c(1);
export const T1 = {
  start: secStart(1), walking: c1('walking'), fig: c1('figure of speech'), zoom: c1("So let's zoom in"), skin: c1('past your skin'),
  cell: c1('into a single cell'), inside: c1('Inside it'), web: c1('web of thin tubes'), micro: c1('microtubules'), spread: c1('spreading'),
  edges: c1('edges'), tracks: c1("They're tracks"), on: c1('And on those tracks'), kin: c1('kinesin'), tail: c1('tail'), grabs: c1('grabs'),
  stalk: c1('long stalk'), feet: c1('two little feet'), sci: c1('Scientists'), heads: c1('call them heads'), onHeads: c1('walks on its heads'),
  one: c1('One foot holds'), other: c1('The other swings'), past: c1('past it'), lands: c1('lands in front'), swap: c1('Then they swap'),
  soNo: c1('So no'), cells: c1('Inside your cells'), end: secEnd(1),
};
/** ch1 close-up: the slow demo step, the swap, then regular walking */
export const N1 = (t: number) => {
  const slow = Math.min(1, Math.max(0, (t - T1.other) / (T1.lands + 0.3 - T1.other)));
  const swap = Math.min(1, Math.max(0, (t - T1.swap) / 0.45));
  return slow + swap;
};
export const STEPS1 = stepTimes(T1.soNo - 0.2, T1.end + 2, 0.62);

const c2 = c(2);
export const T2 = {
  start: secStart(2), each: c2('Each step'), nm: c2('nanometres'), oneStep: c2('One step'), battery: c2('battery'), walkOf: c2("That's the walk"),
  kin: c2('kinesin'), batteryIs: c2('The battery is'), atp: c2('ATP'), fuel: c2('fuel'), grabs: c2('Kinesin grabs'), breaks: c2('breaks it'),
  push: c2('push'), exactly: c2('exactly one step'), break2: c2('Break another'), take: c2('take another step'), but: c2('but eight'),
  how: c2('How small'), nmIs: c2('A nanometre is'), million: c2('millionth'), help: c2("doesn't help"), ruler: c2('try a ruler'),
  mm: c2('A millimetre is'), big: c2('far too big'), hair: c2('typical human hair'), tenK: c2('10000 steps'), still: c2('still hard'),
  time: c2('try time instead'), nails: c2('Your fingernails'), slowly: c2('very slowly'), avg: c2('On average'), every6: c2('every six seconds'),
  wait: c2('wait six seconds'), grew: c2('Your fingernail just'), oneKin: c2('one kinesin step'), end: secEnd(2),
};
// opening walk: one step every 0.9 s; from "battery" each step is preceded by a battery landing on the front head
export const STEPS2A = stepTimes(T2.start - 0.5, T2.grabs - 0.6, 0.9);
export const STEP2_PUSH = T2.push - 0.05;
export const STEP2_TAKE = T2.take + 0.05;

const c3 = c(3);
export const T3 = {
  start: secStart(3), limps: c3('limps'), inside: c3('Inside your cells'), years: c3('For years'), argued: c3('argued'), walked: c3('Maybe it walked'),
  turns: c3('taking turns'), ours: c3('like ours'), or: c3('Or maybe'), inch: c3('inchworm'), same: c3('The same foot'), shuffling: c3('shuffling'),
  apart: c3('how do you tell'), y2003: c3('2003'), stanford: c3('Stanford'), laser: c3('laser'), follow: c3('follow'), timed: c3('timed every step'),
  pauses: c3('The pauses'), fast1: c3('fast'), slow1: c3('Slow'), fast2: c3('Fast', 2), slow2: c3('Slow', 2), oneLeg: c3('One leg'),
  slowOne: c3('slow one', 2), limps2: c3('It limps', 2), giveaway: c3('giveaway'), cant: c3("An inchworm can't"), leads: c3('always leads'),
  every: c3('So every step'), happens: c3('A limp only'), take: c3('feet take turns'), flaw: c3('The flaw'), proof: c3('proof'),
  walks: c3('It walks', 2), end: secEnd(3),
};
/** limping walk: the step of head A comes after a long pause, head B's after a short one */
export const limpTimes = (t0: number, t1: number, fast = 0.42, slow = 1.05) => {
  const out: number[] = [];
  let x = t0;
  let k = 0;
  while (x < t1) {
    out.push(x);
    x += k % 2 === 0 ? fast : slow;
    k++;
  }
  return out;
};
export const STEPS3A = limpTimes(T3.start - 0.5, T3.argued - 0.2);
export const STEPS3LAB = limpTimes(T3.y2003 - 0.2, T3.cant - 0.4);

const c4 = c(4);
export const T4 = {
  start: secStart(4), another: c4("There's another"), other: c4('other way'), inside: c4('Inside your cells'), micro: c4('microtubules'),
  out: c4('Heading out'), edges: c4('edges'), kin: c4('kinesin'), walker: c4('twofooted walker'), back: c4('But things need'), worn: c4('wornout parts'),
  ride: c4('Those ride'), dyn: c4('dynein'), bigger: c4('much bigger'), centre: c4('walks back toward'), same: c4('Same tracks'),
  opposite: c4('opposite directions'), know: c4('So how does'), neither: c4('Neither of them'), check: c4('check'), answer: c4('The answer'),
  inTrack: c4('in the track'), built: c4('A microtubule is built'), pieces: c4('pieces'), point: c4('point the same way'), ends: c4('two ends'),
  kinOnly: c4('Kinesin only'), plus: c4('plus end'), dynOnly: c4('Dynein only'), otherEnd: c4('toward the other'), sign: c4('oneway sign'),
  reads: c4('each walker reads'), end: secEnd(4),
};

const c5 = c(5);
export const T5 = {
  start: secStart(5), huge: c5('something huge'), inside: c5('Inside your cells'), dragging: c5('dragging a load'), bag: c5("So what's in"),
  bubble: c5('bubble of membrane'), full: c5('full of proteins'), bundle: c5('bundle of instructions'), mito: c5('whole mitochondrion'),
  part: c5("That's the part"), fuel: c5('fuel'), bigger: c5('many times bigger'), pulling: c5('pulling it'), straight: c5("doesn't go straight"),
  watch: c5('Watch one'), nerve: c5('nerve cell'), fwd: c5('goes forward'), stops: c5('Stops'), slides: c5('slides back'), fwd2: c5('goes forward again'),
  second: c5('second walker'), dyn: c5('dynein'), otherWay: c5('other way'), sci: c5('Scientists'), turns: c5('take turns'), add: c5('add up'),
  gets: c5('gets where'), smooth: c5('Not a smooth'), two: c5('two steps forward'), back: c5('one step back'), end: secEnd(5),
};

const c6 = c(6);
export const T6 = {
  start: secStart(6), feel: c6("You can't feel"), now: c6('Right now'), every: c6('almost every cell'), tiny: c6('tiny walkers'),
  packages: c6('Carrying packages'), worn: c6('wornout parts'), dragging: c6('dragging mitochondria'), nerves: c6('nerves'), each: c6('each one burning'),
  fuel: c6('fuel'), single: c6('every single step'), chain: c6('Every one of them'), amino: c6('chain of amino'), folded: c6('folded up'),
  legs: c6('with legs'), hand: c6('and all of it'), yourHand: c6('your hand'), hold: c6('Hold it still'), listen: c6('Listen'), nothing: c6('Nothing'),
  tickle: c6('Not a tickle'), hum: c6('Not a hum'), still: c6('And still'), there: c6('in there'), walking: c6('something is walking'),
  walkingEnd: cueEnd(6, 'something is walking'), end: secEnd(6),
};
