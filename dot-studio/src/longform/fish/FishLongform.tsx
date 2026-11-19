import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {Captions} from '../../kit/Captions';
import {Mixer} from '../../kit/audio';
import {Label} from '../../kit/Label';
import {Stage} from '../../kit/Stage';
import {CUES} from './cues';
import {PARTS} from './sections';
import {END, SECTIONS, WORDS} from './timeline';

// "How long can a fish survive out of water?": eight voice sections laid end to end (images/fish-out-of-water/timeline.py). Every
// shot is drawn on the kit Stage, so the same code renders the 16:9 long-form (FishLongform) and each chapter as
// a vertical Short (FishChapter, chapters 1-7 = sections 1-7) with its own captions and audio window.
export const FPS = 60;
const LEAD = 0.55; // a section's pictures start a little before its voice
const TAIL = 1.2; // a chapter Short holds a moment after its last word

const Body: React.FC<{t: number; k: number}> = ({t, k}) => {
  const Part = PARTS[k];
  return (
    <Stage background="#BFE6F2">
      <Part t={t} />
    </Stage>
  );
};

export const FishLongform: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const {width} = useVideoConfig();
  let k = 0;
  SECTIONS.forEach((s, i) => {
    if (t >= s.at - LEAD) k = i;
  });
  const sec = SECTIONS[k];
  return (
    <AbsoluteFill style={{backgroundColor: '#BFE6F2'}}>
      <Body t={t} k={k} />
      <Captions t={t} words={WORDS} />
      <Mixer cues={CUES} />
    </AbsoluteFill>
  );
};
export const LONGFORM_END = END;

/** Start and end (absolute long-form seconds) of chapter n's window. */
export const chapterWindow = (n: number) => {
  const s = SECTIONS[n - 1];
  return {from: s.at - LEAD, to: s.at + s.dur + TAIL};
};

export const FishChapter: React.FC<{chapter: number}> = ({chapter}) => {
  const {from, to} = chapterWindow(chapter);
  const t = from + useCurrentFrame() / FPS;
  const {width, height} = useVideoConfig();
  const sec = SECTIONS[chapter - 1];
  const words = React.useMemo(() => WORDS.filter((w) => w.s >= sec.at - 0.05 && w.s <= sec.at + sec.dur + 0.05).map((w) => ({...w, s: w.s - from, e: w.e - from})), [sec, from]);
  return (
    <AbsoluteFill style={{backgroundColor: '#BFE6F2'}}>
      <Body t={t} k={chapter - 1} />
      {/* the chapter's question stays up as the Short's title, above the stage */}
      <Label t={t} t0={from} x={width / 2} y={height * 0.05} size={Math.round(height * 0.032)} color="#FFFFFF">
        {sec.title}
      </Label>
      <Captions t={t - from} words={words} y={0.78} />
      <Mixer cues={CUES} offset={from} end={to} />
    </AbsoluteFill>
  );
};
