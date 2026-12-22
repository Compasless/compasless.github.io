# Compasless

[Compasless](https://compasless.github.io/) builds open-source robots in Dhaka, Bangladesh. This repository serves our public site from the root of `main` on GitHub Pages. The checked-in site works without a build step.

- [Explore the vehicle](https://compasless.github.io/#assembly) to separate the assembly and locate thrusters by motion.
- [Watch the pool run](https://compasless.github.io/#film) from the deck and underwater.
- [Engineering](engineering/) traces a command, plots the 15 December depth record and gives a software-only test. Its [source notes](engineering/README.md) document the plots and reference revisions.
- [How close is 90°?](turns/) shows all 15 published turn measurements and includes the [CSV](turns/turns.csv).

## Local review

Serve the repository over HTTP with a server that supports byte ranges for seeking. For example, run `npx http-server@14.1.1 . -a 127.0.0.1 -c-1` and open <http://127.0.0.1:8080/>. The [Arati manual](https://compasless.github.io/arati_ws/) and [ESC configurator](https://compasless.github.io/srot-esc-configurator/) have their own Pages repositories.

## The assembly

The eight stills in [assets/arati](assets/arati/) are Cycles renders made from the final 89-solid Arati assembly. The dimensions are rounded from the solid bounds. Surface finishes, lighting, exploded offsets and component colours are for illustration. The four propulsion highlights identify groups by geometry and function. They do not command hardware or model motor speed, direction or thrust.

The original CAD stays outside this repository. The viewer uses a simplified, quantised display mesh with 113,711 triangles. The static exploded render remains available when WebGL 2 or browser decompression is unavailable.

[tools/viewer.js](tools/viewer.js) is the editable source for the lazily loaded [viewer.js](viewer.js). Rebuild the bundle after editing the source.

```sh
work=$(mktemp -d)
npm install --prefix "$work" --no-audit --no-fund three@0.180.0 esbuild@0.25.10
cp tools/viewer.js "$work/entry.js"
"$work/node_modules/.bin/esbuild" "$work/entry.js" --bundle --format=esm --minify --outfile=viewer.js
sed -i 's/[[:blank:]]*$//' viewer.js
cp "$work/node_modules/three/LICENSE" assets/THREE-LICENSE.txt
```

`hull.bin` is a gzip stream of little-endian records. Each record starts with a 14-byte header. It contains four unsigned bytes for part, system, material and reserved space, two unsigned 16-bit counts for vertices and triangles, then three signed 16-bit separation offsets in mm. Positions are signed 16-bit XYZ triples in eighths of a millimetre. Normals are signed normalised byte triples followed by a padding byte for odd vertex counts. Triangle indices are unsigned 16-bit triples. The renderer groups some parts for display and adds the motion highlights.

## Sources

- [SAUVC 2027 submission](https://github.com/Compasless/arati_ws/releases/tag/sauvc-2027-prequal) and [pool report](https://compasless.github.io/arati_ws/sauvc-2027.html). The two 44.13-second films retain the same time base. The underwater camera drives playback. The highlighted route is a schematic of the command sequence. The untethered portion is 31.9 seconds.
- [Field record](https://github.com/Compasless/arati_ws/blob/d92a68a37de3aa428670e8c18a2db6711585e065/.claude/context/platform/srot-integration.md#the-video-runs-in-detail). Four headings give three differences per run. Take 3, turn 4 is reported as 89.4°. The printed headings give 89.3°. The explorer preserves the discrepancy.
- [Fahim’s essay](https://compasless.github.io/arati_ws/why-arati.html), [From photon to thrust](https://fh1m.me/notes/compasless-photon-to-thrust/), [Arati in water](https://fh1m.me/notes/arati-water-tests/), [SROT power and hull](https://fh1m.me/notes/srot-power-and-hull/), [Rakibul’s portfolio](https://rakibulislam1.github.io/portfolio/).
- Portraits from [Fahim’s archive](https://fh1m.me/media/archive/fahim-portrait.webp) and [Rakibul’s portfolio](https://rakibulislam1.github.io/portfolio/images/S.png). The films, portraits, design and artwork remain with their respective owners.
- Local typefaces match the Arati manual. See the [font licence](assets/fonts/OFL.txt) and [Three.js licence](assets/THREE-LICENSE.txt). Run `bash tools/social.sh` with Manrope, librsvg and ImageMagick installed to regenerate the sharing image.

## Release checks

Check 320, 390, 768, 1024, 1280 and 1440 px layouts. Cycle the five camera views with arrow keys and swipe. Change separation, rotate, zoom, isolate each subsystem, highlight each motion and reset. Check the static fallback with WebGL unavailable. Seek through all six chapters, pause and compare the two clocks. Open each field note and each Engineering experiment. Verify keyboard focus, reduced motion, no-script links, 404 navigation and byte-range responses from Pages.
