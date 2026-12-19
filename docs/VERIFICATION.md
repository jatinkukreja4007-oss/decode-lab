# Decode Lab 1.0.0-rc.1 · verification record

**19 December 2026 · local candidate.** No public GitHub repository, deployment, registration or application was created. This report describes the source and the generated offline edition supplied together. No external service, paid credit or runtime API was used.

## Feature matrix

| Area | Delivered and checked |
| --- | --- |
| Home | Interactive SVG sorting machine, three selectable sort traces, concept links, six opening tracks, daily challenge, notes, creator and contribution links |
| Learn and Notes | 26 JSON lessons, 26 note views, search, track/level/status filtering, prerequisites, outcomes, worked examples, code, costs, mistakes, checks and suggested next lessons |
| Studio | 26 deterministic simulations and 109 presets, custom input validation, pointers, graph and tree edges, Fibonacci tree, stack unwind, map and table views, line selection, navigation, speed and share fragments |
| Practice | 78 questions, including 39 predictions, 16 complexity items, concept checks and five implementation decisions. Two hints, retry, timer, score and daily rotation. Submissions use local grading. |
| Progress | Local activity, consecutive dates, lesson status, solved versus attempted count, accuracy, per-track mastery, latest-miss review, resume, suggestions, bookmarks, backup import/export and reset |
| Data Lab | Pandas label/position selection, NumPy scalar indices and unit-stride slices, SQLite distinct rank with ties or missing values. Simulations have explicit bounds. |
| Print | Four one-page A4 downloads. All articles have a print stylesheet. Tested PDF bytes, sample download, print handler and screen rendering of the print rules. |
| Developer release | Importable TypeScript engine and generated JS entry, example, JSON generator, README, license, notices, source manifest, contribution and maintenance guides, issue/PR templates and workflows |
| Hosting | Relative assets and hash routes, optional canonical URL, sitemap and local Open Graph asset. Manual deployment workflow prepared. Public links are pending. |

## What ran

- Local Node v24.24.0, npm 11.21.3 and OpenJDK 21. Offline install, schema validation, custom lint, production build, standalone engine example and generated module import passed. Node reports an experimental type-stripping warning. npm reports an environment proxy option warning. Neither is a site dependency.
- **34 passing Node tests.** Four sorts each checked against all 364 arrays of length zero through five over −1, 0, 1, plus a descending 12-item case. Tested empty and invalid inputs, overflow, no result, duplicates, immutable frames, valid focus/edge indices, base cases, unwind, graph order, date changes, backups and player timing. All 39 launch predictions recomputed from arithmetic or trace operations. The remaining answers have written reasoning and structural checks. There was no independent educator review.
- All 23 Java samples compiled and ran with one representative assertion per sample. The same launch Python examples ran with Pandas 2.2.3 and NumPy 2.3.5. The SQL ran on SQLite 3.55.0 with five fixtures, including ties, NULLs and an empty table.
- **Three browser runs** at 390 × 844, 768 × 1024 and 1440 × 960 CSS pixels in a managed Chromium browser using same-origin frames. Each passed 104 topic views plus 11 directories and supporting routes, horizontal width checks, 26 default trace results, nine calls and reset for fib(4), and the standalone HTML navigation, sort and embedded PDF. The harness controls widgets using DOM events. These checks are distinct from physical device or native touch testing.
- Checked selection and playback, search, mobile menu and Escape, a bookmark and completion, invalid then valid input, stepping, scrubbing, speed, autoplay, URL parsing after reload, two hints, wrong submission, retry, correct submission, reveal, solution, PDF bytes, saved state, timer start, reduced motion, backup serialization, import and confirmed reset. The automated browser harness stubs clipboard writes, confirmation, export download and print to test the app’s side of those interactions. A real Bubble sort PDF download returned 3,980 bytes, matching the checked-in file. A separate native copy action showed success but system clipboard readback could not be verified.
- Inspected rendered views of home, a long lesson, the player, feedback, progress, the Fibonacci tree and the print rules. All four revision PDFs were rendered for visual review and checked with text extraction. Early review found overlapping column numerals, uneven search pointers, a standalone bundling defect and three short rationales. These were corrected before the final passing checks.
- No app-origin errors were found in the reviewed browser logs. Host browser-extension messages were excluded. No ad scripts, remote font links, runtime network clients or eval calls were found. Reviewed the zero-dependency lockfile, bundled licenses and common secret signatures. This is a limited code review. No external vulnerability database was queried.
- Uncompressed build sizes were 324,234 bytes for the self-contained edition, 66,697 for the generated catalog, 29,129 for CSS and 19,249 for the engine. The studio route module loads on demand in the normal build. No autoplaying footage is included. No Lighthouse or frame-rate score is claimed.

## Remaining verification

- Strict semantic TypeScript checking could not run locally. The compiler is absent. `npm run typecheck` intentionally exits with failure in this case. It checks the engine, progress module and every lesson against the typed schema when TypeScript is installed. UI modules are JavaScript. The build uses Node’s native type stripping.
- The independent Playwright runner could not launch because the environment’s Chromium launcher points at a missing executable. The managed browser harness passed instead. Optional GitHub CI includes Playwright with its own Chromium installation and TypeScript. Both workflow YAML files were parsed locally. No Actions run or deployment has taken place.
- Real iOS, Android, embedded Instagram browsers, assistive technology, native clipboard readback, physical printing, the native print dialog and full minute expiration remain manual checks. The self-contained script was exercised over local HTTP. Browser rules for double-clicked file URLs can vary.
- The project intentionally uses native modules and a small Node build in this offline environment. There is no React/Vite installation, server-side judge, sign-in or cross-device sync. Planned topics remain on the roadmap.

## Reproduce

Run the README commands. The optional data check is `python3 scripts/data.py` with Pandas and NumPy installed. PDF regeneration uses `python3 scripts/sheets.py` with ReportLab. Review repository code before executing it. For trusted browser QA with no Playwright installation, use a new local browser profile and a dedicated test origin. After building, copy `tests/viewport.html` and `tests/viewport.js` into `dist/` and start the preview. Open `/viewport.html?w=390&test=1` and repeat with 768 and 1440. Run sequentially. Each run temporarily replaces local app state and attempts restoration in a finally block. Do not interrupt a test on a personal study profile. Run a fresh build to remove the harness before deploying.

[Local test log](results/local.txt) · [Phone](results/qa-390.txt) · [Tablet](results/qa-768.txt) · [Desktop](results/qa-1440.txt) · [Typecheck limitation](results/typecheck.txt)
