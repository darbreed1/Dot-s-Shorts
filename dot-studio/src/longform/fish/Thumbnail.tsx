import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Label} from '../../kit/Label';
import {Stage} from '../../kit/Stage';
import {Backdrop, Cutout, FDot, GOLD, INK, MUD, O2, rand} from './parts';

// YouTube thumbnail (16:9): a mangrove rivulus (the 66-day fish) and a mudskipper out on the mud, Dot on the LEFT facing them
// (he faces the action) misting them with his spray bottle; "66 DAYS / OUT OF WATER". Rendered with
// images/lib/still.mjs, saved as out/fish-out-of-water-longform-thumbnail.jpg (1280x720).
export const FishThumbnail: React.FC = () => {
  const t = 1.3;
  // spray nozzle, measured off the frame; the mist fans out to the right over the fish
  const nx = 140, ny = 662;
  return (
    <AbsoluteFill style={{backgroundColor: '#BFE6F2'}}>
      <Stage background="#BFE6F2">
        <Backdrop color="#BFE6F2" ground={900} groundColor={MUD} />
        <div style={{position: 'absolute', left: 1330, top: 60, width: 140, height: 140, borderRadius: '50%', background: GOLD, border: `8px solid ${INK}`}} />
        <Cutout k="mudskipper" x={560} y={758} w={520} />
        <Cutout k="rivulus" x={1080} y={820} w={560} rot={-4} />
        {Array.from({length: 46}, (_, i) => {
          const u = rand(i * 3 + 1);
          const a = (-14 + 30 * rand(i * 7 + 2)) * (Math.PI / 180);
          const d = 30 + 780 * u;
          const r = (6 + 10 * rand(i * 11)) * (0.6 + 0.4 * u);
          return <div key={i} style={{position: 'absolute', left: nx + Math.cos(a) * d - r, top: ny + Math.sin(a) * d - r, width: r * 2, height: r * 2, borderRadius: '50%', background: O2, border: `4px solid ${INK}`}} />;
        })}
        <FDot t={t} x={-120} y={1010} h={720} swaps={[{at: 0, pose: 'dot_spray'}]} shadow={false} />
        <Label t={t} t0={-5} x={760} y={150} size={210} color={GOLD}>66 DAYS</Label>
        <Label t={t} t0={-5} x={760} y={350} size={130} color="#FFFFFF">OUT OF WATER</Label>
      </Stage>
    </AbsoluteFill>
  );
};
