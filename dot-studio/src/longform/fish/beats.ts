// Beat times (absolute long-form seconds) for every chapter, read off the voice (cue = start of a phrase), so the
// pictures (sections.tsx) and the sounds (cues.ts) hit the same moments.
import {cue, secEnd, secStart} from './parts';

const c = (n: number) => (p: string, nth = 1) => cue(n, p, nth);

const c1 = c(1);
export const T1 = {
  start: secStart(1), thirty: c1('30 times'), pulled: c1('So a fish pulled'), surrounded: c1('surrounded'), still: c1('And it still'),
  problem: c1("The problem isn't"), gills: c1("It's the gills"), rows: c1("A fish's gills"), packed: c1('packed with'), under: c1('Underwater'),
  pages: c1('like the pages'), flows: c1('Water flows'), slips: c1('oxygen slips'), lift: c1('Now lift'), nothing: c1('Nothing is holding'),
  collapsing: c1('collapsing'), surface: c1('That huge surface'), notThat: c1("So it's not that"), reach: c1('The fish just'),
  close: c1('Out of the water its gills'), book: c1('like a book'), end: secEnd(1),
};

const c2 = c(2);
export const T2 = {
  start: secStart(2), number: c2('But the number'), trick: c2('real trick'), pleco: c2("It's a pleco"), video: c2('a video of one'),
  million: c2('million views'), often: c2("You'll often hear"), thirty: c2('30 hours'), caption: c2("Even the video's"), est: c2("isn't established"),
  what: c2('What is established'), come: c2('Plecos come from'), low: c2('where the water'), gulp: c2('So they gulp'), swallow: c2('and swallow it'),
  many: c2('In many plecos'), enlarged: c2('enlarged'), blood: c2('full of blood'), passes: c2('Oxygen passes'), lung: c2('almost like a lung'),
  backup: c2("So the pleco's"), food: c2('digest its food'), breathes: c2('It breathes with'), end: secEnd(2),
};

const c3 = c(3);
export const T3 = {
  start: secStart(3), rainy: c3('On rainy nights'), groups: c3('sometimes in groups'), wriggle: c3('wriggle across'), hit: c3('Many get hit'),
  strange: c3('But the strangest'), come: c3('They come from'), florida: c3('have lived wild'), walk: c3('They walk on'), bracing: c3('bracing'),
  swinging: c3('swinging'), clumsy: c3("It's clumsy"), damp: c3('as long as they stay damp'), breathe: c3('To breathe on'), tree: c3('branches like'),
  lung: c3('It works much'), rely: c3('They rely'), reach: c3("if one can't"), drown: c3('it can drown'), walkLand: c3('A fish that can walk'),
  drownUnder: c3('and drown underwater'), end: secEnd(3),
};

const c4 = c(4);
export const T4 = {
  start: secStart(4), crawls: c4('crawls out'), part: c4('Part of that'), rest: c4('The rest'), asia: c4("They're from"), invasive: c4('invasive'),
  y2019: c4('2019'), put: c4('put snakeheads'), rowed: c4('They rowed'), grass: c4('faster over grass'), out: c4('Out of water'),
  gulping: c4('gulping air'), howLong: c4('So how long'), often: c4("You'll often read"), team: c4("The Wake Forest team's"), twenty: c4('up to 20'),
  moist: c4('if it stays moist'), found: c4('They also found'), salty: c4('too salty'), acidic: c4('too acidic'), co2: c4('carbon dioxide'),
  so: c4('So the snakehead'), bad: c4('It walks away'), end: secEnd(4),
};

const c5 = c(5);
export const T5 = {
  start: secStart(5), hops: c5('hops across'), blinks: c5('and blinks'), way: c5('But the way'), live: c5('Mudskippers live'), high: c5('At high tide'),
  low: c5('At low tide'), kinds: c5('Some kinds'), noLids: c5('With no eyelids'), blink: c5('they blink'), pulling: c5('pulling their eyes'),
  breathe: c5('And to breathe'), skin: c5('through their skin'), lining: c5('the lining'), wet: c5('as long as they stay wet'),
  chambers: c5('Their gill chambers'), tight: c5('close up tight'), carry: c5('carry water'), bubble: c5('bubble of air'), so: c5('So a mudskipper'),
  takes: c5('It takes some'), end: secEnd(5),
};

const c6 = c(6);
export const T6 = {
  start: secStart(6), reason: c6('And the reason'), african: c6('The African lungfish'), enough: c6("aren't enough"), lung: c6('It also has a lung'),
  air: c6('come up for air'), half: c6('every half hour'), drowns: c6('or it drowns'), pool: c6('When its pool'), burrows: c6('burrows into'),
  slime: c6('covers itself'), hardens: c6('The slime hardens'), opening: c6('small opening'), slows: c6('Then it slows'), stay: c6('It can stay'),
  years: c6('two years'), rains: c6('When the rains'), wakes: c6('it wakes up'), so: c6('So the lungfish'), needs: c6('It needs the air'),
  cant: c6("What it can't"), wraps: c6('wraps itself'), end: secEnd(6),
};

const c7 = c(7);
export const T7 = {
  start: secStart(7), days: c7('days out of water'), rebuild: c7('And it does it'), mangrove: c7("It's the mangrove"), dry: c7('When pools dry'),
  crab: c7('crab burrows'), coconut: c7('coconut'), cans: c7('even beer cans'), biologist: c7('Biologist'), logs: c7('packed inside'),
  lab: c7('In the lab'), days2: c7('days', 2), thin: c7('They came back'), skin: c7('Out of water they breathe'), most: c7('But in most fish'),
  collapse: c7('collapse'), week: c7('After about a week'), mass: c7('grows a mass'), protects: c7('which biologists'), back: c7('Back in water'),
  fight: c7("It doesn't fight"), packs: c7('It packs'), end: secEnd(7),
};

const c8 = c(8);
export const T8 = {
  start: secStart(8), most: c8('For most fish'), because: c8('because their gills'), ones: c8('The ones that'), stomach: c8('A stomach'),
  tree: c8('A treeshaped'), lung: c8('A lung'), skin: c8('Their own skin'), every: c8('And every one'), weak: c8('same weak spot'),
  pleco: c8('The pleco'), walkcat: c8('the walking catfish'), snake: c8('the snakehead'), mud: c8('the mudskipper'), lung2: c8('the lungfish'),
  riv: c8('and the rivulus'), wet: c8('all need to stay wet'), real: c8('So the real question'), damp: c8("It's how long"), end: secEnd(8),
};
