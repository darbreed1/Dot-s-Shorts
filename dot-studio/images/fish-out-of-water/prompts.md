# fish-out-of-water: pictures

Model gpt_image_2_5, 4k, quality high, transparent background, reference = dot-hero job a67b7f06-2d0a-40e1-acd0-4647472a5822
(role image_references; style only for the fish). Fish: 3:2, "seen exactly from the side, facing right" + STYLE_OBJ
("... no sky, no water, no ground, no shadow"). Dot: dot_spray (2:3), new pose, copied into images/dot/ with its prompt.

| file | prompt (before STYLE_OBJ) |
|------|---------------------------|
| goldfish | A plain orange cartoon goldfish, mouth slightly open, a curved gill cover line behind the head, one round black eye with a white glint, simple rounded fins and a soft flowing tail. |
| pleco | A suckermouth armoured catfish: long tapered dark grey-brown body in rows of bony plates with a pale spotted pattern, a tall sail-like dorsal fin, a wide flat head, eye high on the head, a round sucker mouth under the snout, a forked tail. |
| walkcat | A walking catfish: long eel-like olive-grey body, lighter belly, long low fins along the back and belly to a rounded tail, four long whiskers, flat broad head, small eye, determined little smile, the front fin's stiff spine planted like an elbow. |
| snakehead | A northern snakehead: long round tan body with dark brown blotches, long dorsal and belly fins, rounded tail, flat snake-like head with a wide mouth, grumpy determined frown. |
| mudskipper | A mudskipper propped up on its two front fins: blunt head with two big bulging eyes on top like periscopes, wide friendly mouth, puffed cheeks, grey-brown body with light-blue spots, two raised dorsal fins, tail lying flat. |
| lungfish | An African lungfish: long eel-like grey-brown body with dark speckles, thin whip-like paired fins, a low back fin running into a pointed tail, small eye, calm patient look. |
| rivulus | A mangrove rivulus: small slim olive-brown killifish with dark speckles, a dark ringed spot at the top of the tail base, rounded tail, fins set far back, cheerful little mouth. |

Everything else (jars, bowl, phone, gills, book, road, rain, lid, lab lanes, tide, pie chart, cocoon, mangroves, burrow,
coconut, can, log, cards, spray mist) is drawn in code in src/longform/fish/.

Voice: eight takes (one per chapter), Dot's locked voice, pauses capped at 0.5 s (images/lib/tighten.py). Two takes
hit a rate limit on the first submit and were resubmitted with the same text. Caption fixes (clean.py): Whisper's
"rode" -> "rowed", "rivolis"/"rivulous" -> "rivulus", "mud skippers" -> "mudskippers", "back-up" -> "backup".
New sounds (Higgsfield seed_audio, in public/sfx): rain, car_pass, book_slam, gulp.
