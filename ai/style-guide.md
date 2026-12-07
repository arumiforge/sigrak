# Visual identity and style guide — SIGRAK

These rules win over any brief. Shared rules: `docs/fondasi/visual-assets.md` and `docs/ui.md` (D-390, F-011, F-022).
The app itself stays a calm work tool (`docs/final/design-system.md`); the illustrations give it warmth and a place.

**Style since D-516: 3D isometric vector illustration (SVG).** Every illustration, the logo mark and the loaders are
drawn as isometric vectors (§5–§9). The earlier gouache paintings are no longer made. The identity, respect rules,
cast and settings below (§1–§4) stay as they were.

## 1. Identity

- **Who**: Indonesian SD and MI teachers, principals and supervisors at work, and their pupils (grades 1–6, about
  6–12 years old). Teachers are the main characters; pupils appear with them in class.
- **Where**: public SD and MI (madrasah) all over Indonesia, in cities, small towns and villages; Java, Sumatra,
  Kalimantan, Sulawesi, Bali, Nusa Tenggara, Maluku and Papua.
- **Values**: Bhinneka Tunggal Ika — different regions, skin tones, faces, religions, dress and abilities, side by side
  as ordinary classmates and colleagues. Diligent, warm, a little humour, never preachy.
- **Feel**: real classrooms on a real school day, seen by someone who has taught there. Not a stock photo, not an
  advertisement, not a Western classroom.

## 2. Respect rules (strict)

**Religion**
- MI scenes are Islamic in a quiet, everyday way (a mushola in the background, a teacher with a peci, a prayer mat
  folded on a shelf). Public SD scenes mix pupils and teachers of Islam, Protestant and Catholic Christianity,
  Hinduism, Buddhism and Konghucu; religion is shown only through ordinary dress and setting, never as a costume.
- Never depict Allah, the Prophet, angels, gods or saints in human form; no faces on religious figures; no Kaaba close-ups.
- No legible or pseudo-Arabic, Javanese, Balinese or Latin script anywhere, also not on the board, books or banners.
  Books and boards show abstract lines and shapes only. A Qur'an, Bible or other holy book is never on the floor, under
  feet, open with visible text, or used as a prop.
- No religious symbol as decoration (no crosses, crescents, om signs or temple roofs as patterns).
- Never place religion next to a stereotype (no "the Christian pupil is from Papua" or "the hijab girl is shy").

**Dress**
- SD pupils: the national uniform (white shirt, red shorts, trousers or skirt; long sleeves and long skirt or trousers
  for some), on some days batik or Pramuka. MI pupils: the madrasah uniform as the brief says (often green or white
  with long sleeves; boys with peci on some days).
- Girls: some wear a hijab (white or matching the uniform, worn properly, no hair showing), some do not; both are
  normal in the same public SD class. In MI scenes Muslim girls wear a hijab.
- Teachers: ASN khaki uniform, batik, or modest everyday clothes; female teachers with and without hijab in SD,
  with hijab in MI; male teachers with or without peci.
- Clothing is always modest and neat: no tight, short or see-through clothes, no bare shoulders.
- Regional dress only when the brief says so (for example a school event); never as the default "look" of a region.

**People**
- Bodies, faces and skin tones vary; Papuan, Batak, Javanese, Sundanese, Balinese, Bugis, Chinese-Indonesian, Dayak,
  Minang and other features without caricature. No lightened skin, no "beauty filter".
- Disabilities appear naturally and taking part, never as pity or inspiration: a pupil in a wheelchair at a desk, a
  pupil with a hearing aid, a pupil with a white cane or low-vision glasses, a pupil with Down syndrome. At most one per
  scene unless the brief says otherwise, never the joke and never the only one left out.
- Children are always fully clothed, safe and supervised; no child alone with an adult in a closed room; no
  physical punishment, no crying child as decoration, no dangerous play.
- Adults and children are generic: never the likeness of a real person, official, celebrity or teacher.

**Places and objects**
- No real school names, logos, crests, flags with text, Garuda Pancasila, portraits of the president or other
  officials, or brand logos. The red-and-white flag may appear small and correct (red on top) when the brief asks.
- Screens and papers show only abstract shapes; no readable dates, scores, names or AI wording.

## 3. Cast (the same people across images)

| Code | Who | Look |
|---|---|---|
| `GURU-A` | Bu Ratna, class teacher in a public SD, about 40 | Javanese features, khaki ASN uniform or batik, white hijab, reading glasses on a cord |
| `GURU-B` | Pak Yosef, SD teacher, about 30 | Papuan features, short curly hair, batik shirt, lanyard |
| `GURU-C` | Bu Made, SD teacher, about 35 | Balinese features, hair in a low bun, no hijab, batik blouse |
| `GURU-D` | Pak Hasan, MI teacher, about 45 | Sundanese features, black peci, light green shirt |
| `GURU-E` | Bu Siti, MI teacher, about 28 | Bugis features, olive hijab, long tunic, uses a tablet |
| `KEPSEK` | Bu Lina, principal, about 50 | Chinese-Indonesian features, short grey hair, no hijab, dark blazer over batik |
| `MURID-1…6` | Pupils | Mixed: hijab and no hijab, boys and girls, one in a wheelchair (`MURID-4`), one with a hearing aid (`MURID-5`), different skin tones and hair |

A brief names the cast codes it uses; Codex keeps proportions, skin tone, hair, head covering and clothing
consistent between images, so each person is recognised by silhouette and colours (§7).

## 4. Settings

Real Indonesian classrooms: whiteboard or old blackboard, louvre windows, ceiling fan, tiled floor, wooden desks in
pairs, wall charts with abstract shapes, a pot plant, a broom in the corner, school bags on chair backs, shoes at the
door in some scenes. Staff room with stacked folders and a shared printer. School yard with a flagpole, a banyan or
mango tree, a canteen. MI: the same, plus a small mushola or wudu taps in the background. Light, tidy, slightly worn;
not luxurious, not poor.

## 5. Colour

- The app's primary colour is Apple's system blue (`--primary` `#0068DB` light, `#409CFF` dark; D-495). CSS and the
  mask SVGs never hard-code it: they use `var(--primary)` or `currentColor`. Illustration SVGs are the one exception:
  they carry the fixed palette below, because they are shown as `<img>` on light and dark pages alike.
- Every solid in an illustration has **three tones**: top face (lightest), left face (middle), right face (darkest),
  with the light coming from the upper left. Use only these tones (small in-between tints are fine for details):

  | Colour | Top | Left | Right | Typical use |
  |---|---|---|---|---|
  | Chalk white | `#FBF8F1` | `#ECE6D8` | `#D9D1BF` | Walls, paper, shirts |
  | Paper cream | `#F3E9D2` | `#E3D4B4` | `#CDBB96` | Floors, slabs, books |
  | Sand | `#E2C99B` | `#CDAF7C` | `#B39363` | Khaki uniforms, slab sides |
  | Terracotta | `#D9805F` | `#C0654A` | `#9E4F3A` | Roofs, red uniform, folders |
  | Sage | `#A9C1A0` | `#8DA785` | `#6F8A69` | Plants, wall dado, MI uniform |
  | Wood brown | `#B98557` | `#9A6A42` | `#7A5233` | Desks, chairs, doors, shelves |
  | Soft ink blue | `#7D8FA6` | `#63768D` | `#4B5B70` | Bags, trousers, boards, screens off |
  | **Accent blue** | `#0068DB` | `#0057B8` | `#004A9C` | **One** object per image (named in the brief) |

- Skin tones (lit / shaded): `#F1CFAE`/`#DDB48F`, `#E0B088`/`#C9956B`, `#C68B5E`/`#A87249`, `#9C6640`/`#80512F`,
  `#6E4529`/`#58361F`. Hair `#2E2824` and grey `#A9A39B`; eyes and fine details `#3A3631`.
- **One accent object** per image in the accent blue (a phone case, a folder, a bag, a book); no other blue object
  and no blue cast. Soft ink blue is muted and does not count as the accent.
- Every illustration reads on the light page (`#F2F2F7`, `#FFFFFF`) and on the dark page (`#000000`, `#1C1C1E`):
  large shapes are never darker than soft ink blue's right face (`#4B5B70`); hair and eyes are small. No dark copies.

## 6. Illustrations (3D isometric vector, D-516)

- **Projection:** true isometric, the three axes at 30° / 150° / 90°, parallel lines stay parallel, no perspective,
  no vanishing point. Every object in an image sits on the same grid at the same scale.
- **Shading:** flat fills in the three tones of §5. No outlines around shapes: edges come from the tone change. At
  most one soft two-stop linear gradient per large plane (a wall, a floor), never on people. Contact shadows are
  flat shapes in `#000000` at 8–14 % opacity on the floor, offset down-right.
- **Diorama:** scenes are cut-away rooms or patches of school ground on an isometric **slab** with a visible thickness
  (paper-cream top, sand sides), two walls at most, open towards the viewer. Small object vignettes (empty states,
  share images) stand on a small slab or on nothing. Nothing floats; there is no background rectangle.
- **Detail:** clean and calm, a few well-chosen props. Papers, boards, books and screens show only abstract bars,
  blocks and lines.
- **Format:** SVG with a `viewBox` in the brief's ratio, real transparency around the slab, optimised (SVGO multipass
  or equivalent, coordinates at one decimal). Allowed elements: `svg`, `g`, `path`, `rect`, `circle`, `ellipse`,
  `polygon`, `polyline`, `line`, `defs`, `linearGradient`, `stop`, `clipPath`. No `<style>`, `<filter>`, `<mask>`,
  `<text>`, `<image>`, `<script>`, event handlers or external references.
- **Areas and budgets** (SVG file size; the `viewBox` ratio comes from the brief):

  | Area | Shown at most | Budget |
  |---|---|---|
  | `hero` | 1100 px wide | 150 KB |
  | `section` | 800 px | 100 KB |
  | `guide` | 1000 px | 120 KB |
  | `state` | 240 px | 40 KB |
  | `langkah` | 640 px | 60 KB |
  | `ikon` | 512 px | 30 KB |
  | `share` | 1200 × 630, plus a JPG and a WebP export (180 KB each) for `og:image` | 150 KB |

- **Variants:** one file per image, no dark copies.

## 7. People in isometric

- Small isometric figures about six heads tall, standing or sitting on the grid like the furniture, busy with a task;
  nobody poses or faces the viewer.
- Faces are simple: skin-tone shapes, two small dot eyes in `#3A3631`, no mouth, nose or eyebrows. Mood comes from
  posture and gesture.
- Hands are simple rounded shapes without separate fingers.
- Each cast member keeps the same skin tone, hair or head covering, clothing colours and proportions in every image
  (§3); a hijab fully covers hair and neck, a peci sits straight and black.
- Uniforms follow §2 in the palette of §5: SD white shirt (chalk white) with red (terracotta) shorts, trousers or
  long skirt; MI uniform in sage or chalk white with long sleeves; khaki ASN uniform in sand; batik as a simple
  two-tone repeat of small shapes, no fine pattern.
- Wheelchairs, hearing aids, white canes and glasses are drawn as clearly as the furniture.

## 8. Base style block (copy unchanged into every illustration brief)

```
3D isometric vector illustration (SVG), true isometric projection with axes at 30°, no perspective. Flat fills only, three tones per solid (top lightest, left middle, right darkest, light from the upper left), no outlines, no textures, no noise, no blur, no glow. Warm natural palette from ai/style-guide.md §5 (chalk white, paper cream, sand, terracotta, sage, wood brown, soft ink blue) with exactly one accent object in #0068DB. An Indonesian primary school, everyday and real, built as a calm cut-away diorama on an isometric slab with visible thickness, transparent around it. Small isometric people about six heads tall with simple faces (two dot eyes, no mouth), busy with a task, never facing the viewer. Modest neat clothing. No text, letters, numbers, Arabic or other script, logos, emblems, flags with text or watermarks anywhere; boards, books and screens show only abstract bars and blocks.
```

## 9. Vectors (masks, loaders) and CSS

- Patterns, dividers and button shapes are masks: only `#000` fills (with `fill-opacity` for tones), painted by CSS
  through `mask-image` with `var(--primary)` or another token; always with the `-webkit-mask` fallback.
- Loaders and icons follow the isometric grid of §6: an isometric solid drawn as three faces of one colour, the faces
  told apart by opacity (`currentColor` at 1, 0.72 and 0.48, or `#000` at those opacities in a mask).
- No `<text>`, `<script>`, `<image>`, `<foreignObject>`, event handlers or external references; a `viewBox` always.
- CSS is plain CSS in `@layer components`, no `@apply`, no hard-coded brand colours, no uppercase text, no thick
  coloured top or side borders; every animation stops under `prefers-reduced-motion: reduce`.
- Budgets: pattern 4 KB, divider 3 KB, button 6 KB, loader 4 KB per SVG.

## 10. Never (`docs/fondasi/ui.md`)

- AI-slop looks: purple–blue gradients, glowing blobs, neon, lens flares, glossy plastic, clay or chrome 3D renders,
  random floating cubes, spheres or coins as filler, heavy drop shadows, generic smiling mascots, laptops on every
  desk, Western classrooms (lockers, carpets, a fireplace), snow, autumn leaves.
- Perspective or mixed projections in one image; objects off the grid.
- Text, letters or numbers in images; emoji; icons inside tinted circles; eyebrow labels.
- Copyrighted characters or look-alikes; real people; real school or organisation logos.

## 11. Rules for every illustration

- Check against §2 before delivering: religion, dress, people, places.
- One clear subject; the area named in the brief stays empty for the HTML text.
- Same cast silhouettes and colours as earlier deliveries (§3, §7).
- Same grid angle, tone set and slab look across a batch, so the images read as one set.
- A preview page `ai/generated/demo/index.html` shows every illustration of the batch on `#FFFFFF`, `#F2F2F7`,
  `#000000` and `#1C1C1E`.
