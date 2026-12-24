# Compasless Engineering

The static Engineering page lives at `/engineering/`. Serve the parent repository with `python3 -m http.server 8000` and open <http://localhost:8000/engineering/>. It uses the shared `../assets/fonts.css` and company mark. No build, analytics, or runtime data service is required.

## Evidence

- The control-path exhibit pairs the [filmed mission sequence](https://github.com/Compasless/arati_ws/blob/d92a68a37de3aa428670e8c18a2db6711585e065/.claude/context/platform/srot-integration.md#the-video-runs-in-detail) with the [wire contract](https://github.com/Compasless/srot-control-board/blob/21b62571609b289603955fe18e84b0eca3a5ba31/HIGH_LEVEL_COMPUTE_INTEGRATION.md#43-the-move-verb) and both host drift checks. Wire verb 0 maps to firmware enum 1 via the separately checked offset.
- [The public 15 December CSV](https://github.com/Compasless/arati_ws/blob/d92a68a37de3aa428670e8c18a2db6711585e065/docs/evidence/recordings/2026-12-15-untethered-auto.csv) supplies the 46 rows from 20:55:35 through 20:56:20, preserved in `media/depth-extract.csv`. The SVG uses x = sample index / 45 and y proportional to board depth across −15 to 30 cm, positive down. The 20 to 39 cm drift was a target observed in a separate tethered test, documented in [SROT #192](https://github.com/Compasless/srot-control-board/commit/94ebac7f15afa84c8c9e12a51cb90b5a74c07dc0).
- The 59% and 6% heave-band results and 20% review threshold are published in the [18 December scorecard change](https://github.com/Compasless/arati_ws/commit/408392a0e3a5f7c3fc84eebee5aae09551e623f2). The comparison uses those summaries directly. The [arrival change](https://github.com/Compasless/srot-control-board/pull/217) addresses a separate rate-estimation failure.
- The pool image is a Raea still at 33.4 s from the [public submission’s web cut](https://compasless.github.io/arati_ws/sauvc-2027.html), cropped within the underwater camera pane and lightly graded. The [Bondor Dive screenshot](https://raw.githubusercontent.com/Compasless/arati_ws/d92a68a37de3aa428670e8c18a2db6711585e065/docs/imgs/bondor/bondor-dive.webp) is a public disarmed bench setup, cropped to its instrument area. The displayed eight output slots describe that bench configuration.

## Verification

- Ran the pinned [ground-station source](https://github.com/Compasless/srot-ground-station/tree/09b2b06a0b93455fbd0d5ec12528c7fa0ed515d8) through `python3 tests/bridge/run.py` with Python and `g++`. All 14 cases passed.
- Checked each plotted row and all scrubber readings against the upstream CSV. Reviewed the before/after values, threshold and field vocabulary against the upstream commits.
- Reviewed Chromium prints at 1440, 1280, 768, 390 and 320 CSS pixels. The document and viewport widths matched at every size. Exercised keyboard stage selection, keyboard and touch sample selection, heave comparison, copy and selection fallback, reduced motion and the static evidence with JavaScript disabled. Confirmed the site links against public destinations or the pinned raw sources where GitHub throttled the rendered page.
