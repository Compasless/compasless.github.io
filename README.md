# Compasless

Public website for Compasless, an open-source robotics company in Dhaka. The root page is plain HTML, CSS and JavaScript with local assets. GitHub Pages can serve it directly from the repository root. `.nojekyll` is part of the site.

## Run locally

Start a local preview from the repository root.

```sh
python3 -m http.server 8000
```

Open <http://localhost:8000/>. Serving the files over HTTP lets the browser load the fonts and captions locally. To test random-access video seeking, use a preview server that supports HTTP byte ranges for MP4s. The Python server is sufficient for layout and basic playback. Use a range-capable static server or a Pages preview for origin-level seeking verification.

The Arati documentation and ESC configurator are separate project sites at the existing `/arati_ws/` and `/srot-esc-configurator/` URLs. The homepage links to those URLs directly.

## Sources and assets

- [Arati project and its assembly views](https://compasless.github.io/arati_ws/), [source workspace](https://github.com/Compasless/arati_ws), and [established Compasless mark](https://github.com/Compasless/arati_ws/tree/main/docs/assets/compasless). The mark and CAD views are Compasless artwork.
- [SAUVC pre-qualification release](https://github.com/Compasless/arati_ws/releases/tag/sauvc-2027-prequal) and [pool report](https://compasless.github.io/arati_ws/sauvc-2027.html). The site movie crops the underwater camera pane from the public web cut and preserves its time base. The original submission includes both angles and its original graphics. The mission overlay on this homepage is a schematic of the command sequence.
- The [release clip](assets/release.mp4) uses the poolside camera. Raea was used for frame inspection, contact sheets and the five-second trim. [Remotion](tools/motion/release.tsx) rendered the final 150 frames at 30 fps from the trimmed source named `public/launch-take.mp4`. FFmpeg prepared the underwater edit, web stills and fast-start playback. No rendering tools are needed to serve the site.
- Founder sources include [Why Arati](https://compasless.github.io/arati_ws/why-arati.html), [From photon to thrust](https://fh1m.me/notes/compasless-photon-to-thrust/), [Arati in water](https://fh1m.me/notes/arati-water-tests/), [depth control](https://fh1m.me/notes/arati-depth-control/), [power and hull](https://fh1m.me/notes/srot-power-and-hull/), and [Rakibul Islam’s portfolio](https://rakibulislam1.github.io/portfolio/).
- The field journal links directly to the bench and pool commits. The heave plot uses the percentages from the [18 December pool scorecard](https://github.com/Compasless/arati_ws/commit/408392a0e3a5f7c3fc84eebee5aae09551e623f2). The seven engineering entries link to their upstream repositories and specific build, integration or use instructions.
- The self-hosted Noto Sans and Noto Sans Bengali subsets use the SIL Open Font License 1.1. Their copyright notices and full terms are in [Noto Sans](assets/OFL-latin-greek-cyrillic.txt) and [Noto Sans Bengali](assets/OFL-bengali.txt).

## Verification

Check the homepage at 1440, 1280, 768, 390 and 320 CSS pixels. The page width should match the viewport. Tab through the skip link, nav, release playback, assembly angles, film chapters and command disclosures. Play and pause the two clips, open the captions, and seek through the six mission chapters. Check that the highlighted route segment changes as playback proceeds. With scripting off, the original film link, timecoded media links and written chapter descriptions remain available. With reduced motion enabled, the release remains still until activated.

The source and documentation links were checked against their public endpoints. Byte-range delivery on the published Pages origin is a deployment check.

## Field data and portraits

[How close is 90°?](https://compasless.github.io/turns/) lets you pick one of 15 recorded turns and inspect the board headings on either side. The dial and [CSV](turns/turns.csv) use the [18 December run table](https://github.com/Compasless/arati_ws/blob/d92a68a37de3aa428670e8c18a2db6711585e065/.claude/context/platform/srot-integration.md#the-video-runs-in-detail). Four successive headings yield three changes. The original table reports 89.4° for Take 3, turn 4, while the printed headings give 89.3°. The display preserves that distinction.

The film cursor shows progress within the edited chapters. Its schematic has no distance scale. The original submission is linked beside the player.

The founder portraits come from [Muhammad Fahim Faisal’s archive](https://fh1m.me/media/archive/fahim-portrait.webp) and [Rakibul Islam’s portfolio](https://rakibulislam1.github.io/portfolio/images/S.png). The second is served as WebP. Portraits, films and brand artwork remain with their respective owners.

To check a release, test the gallery at 320 px, select a film chapter on a server with byte-range support, and compare the rehearsal’s last turn with the source. The heading crosses north from 272.8° to 2.1° for a change of 89.3°. Arrow keys navigate the table. With JavaScript disabled the readings and the download are still available.
