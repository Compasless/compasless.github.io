# Compasless

Public website for Compasless, an open-source robotics company in Dhaka. The root page is plain HTML, CSS and JavaScript with local assets. GitHub Pages can serve it directly from the repository root. `.nojekyll` is part of the site.

## Run locally

From the repository root:

```sh
python3 -m http.server 8000
```

Open <http://localhost:8000/>. A static HTTP preview is preferable to opening the file directly because browsers restrict local font and caption requests. To test random-access video seeking, use a preview server that supports HTTP byte ranges for MP4s. The Python server is sufficient for layout and basic playback. Use a range-capable static server or a Pages preview for origin-level seeking verification.

The Arati documentation and ESC configurator are separate project sites at the existing `/arati_ws/` and `/srot-esc-configurator/` URLs. The homepage links to those URLs directly.

## Sources and assets

- [Arati project and its assembly views](https://compasless.github.io/arati_ws/), [source workspace](https://github.com/Compasless/arati_ws), and [established Compasless mark](https://github.com/Compasless/arati_ws/tree/main/docs/assets/compasless). The mark and CAD views are Compasless artwork.
- [SAUVC pre-qualification release](https://github.com/Compasless/arati_ws/releases/tag/sauvc-2027-prequal) and [pool report](https://compasless.github.io/arati_ws/sauvc-2027.html). The site movie crops the underwater camera pane from the public web cut and preserves its time base. The original submission includes both angles and its original graphics. The mission overlay on this homepage is a schematic of the command sequence.
- The homepage release clip crops the poolside camera pane. Raea was used for contact sheets, frame inspection and the five-second trim. FFmpeg made the web MP4s and stills. A Remotion composition was bundled during development for the release clip. The normal Remotion renderer could not run its headless browser in this environment, so the shipped edit uses the Raea trim and FFmpeg encode. The site requires neither tool at runtime.
- Founder sources include [Why Arati](https://compasless.github.io/arati_ws/why-arati.html), [From photon to thrust](https://fh1m.me/notes/compasless-photon-to-thrust/), [Arati in water](https://fh1m.me/notes/arati-water-tests/), [depth control](https://fh1m.me/notes/arati-depth-control/), [power and hull](https://fh1m.me/notes/srot-power-and-hull/), and [Rakibul Islam’s portfolio](https://rakibulislam1.github.io/portfolio/).
- The field journal links directly to the bench and pool commits. The heave plot uses the percentages from the [18 December pool scorecard](https://github.com/Compasless/arati_ws/commit/408392a0e3a5f7c3fc84eebee5aae09551e623f2). The seven engineering entries link to their upstream repositories and specific build, integration or use instructions.
- The self-hosted Noto Sans and Noto Sans Bengali subsets use the SIL Open Font License 1.1. Their copyright notices and full terms are in [Noto Sans](assets/OFL-latin-greek-cyrillic.txt) and [Noto Sans Bengali](assets/OFL-bengali.txt).

## Verification

Check the homepage at 1440, 1280, 768, 390 and 320 CSS pixels. The page width should match the viewport. Tab through the skip link, nav, release playback, assembly angles, film chapters and command disclosures. Play and pause the two clips, open the captions, and seek through the six mission chapters. Check that the highlighted route segment changes as playback proceeds. With scripting off, the original film link, timecoded media links and written chapter descriptions remain available. With reduced motion enabled, the release remains still until activated.

The source and documentation links were checked against their public endpoints. Byte-range delivery on the published Pages origin is a deployment check.
