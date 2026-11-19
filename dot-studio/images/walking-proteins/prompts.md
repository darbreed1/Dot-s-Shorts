# walking-proteins: pictures

Model gpt_image_2_5, 4k, quality high, transparent background, reference images/dot/dot-hero.png. Every Dot prompt
ends with the STYLE_CHAR block, the prop with STYLE_OBJ (cutout-cartoon-shorts skill, section 3).

- dot_hand, dot_listen, dot_point, dot_ruler (2:3): new poses, copied into images/dot/ with their prompts in
  images/dot/prompts.md.
- mito (3:2): "A big cartoon mitochondrion seen from the side: a plump rounded capsule / bean shape lying
  horizontally, a smooth coral-orange outer membrane, and inside it a lighter peach wavy folded inner membrane drawn
  as a zigzag ribbon running along its length. On the front it has a simple face: two small solid black oval eyes
  with flat half-lowered eyelids, looking bored and unimpressed, and a small flat straight mouth. No arms, no legs,
  no other characters."

Everything else (kinesin, dynein, microtubules, cells, skin, the battery, bubble, mRNA bundle, sack, ruler, hair,
fingernail, stopwatch) is drawn in code in src/longform/walking/parts.tsx so the walkers' feet can really step.

Voice: six takes (one per chapter), Dot's locked voice. Chapter 2 and 6 were retaken (take 1 of chapter 2 swallowed
"Each"; chapter 6 repeated "of them"); chapter 6 take b had a stray "Now" between "right now" and "Hold it still",
cut out in a silent gap. Pauses capped at 0.5 s (0.45 s in chapter 2), and at 1.1 s from "Hold it still" on so the
silence stays. Chapter 2 has 5.3 s of real silence added after "So wait six seconds." so the stopwatch really runs
six seconds before "Your fingernail just grew by one kinesin step."
