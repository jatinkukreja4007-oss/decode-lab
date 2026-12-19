# Architecture and design decisions

The README contains the data-flow diagram. Each layer has a narrow contract.

| Layer | Location | Responsibility |
| --- | --- | --- |
| Curriculum | `src/content/*.json` and `model.ts` | One ordered source for lessons, notes, questions, examples, prerequisites and links |
| Simulation | `src/engine/index.ts` | Parse small inputs, produce immutable steps and schedule playback |
| Views | `src/app/` | Render and dispose home, learning, studio and personal routes |
| Shared visuals | `src/components/engine-art.js` | Project values onto an SVG tray and draw the track diagrams |
| Progress | `src/app/progress.ts` | Validate backups, calculate dates, scores and review state |
| Build | `scripts/build.mjs` | Validate JSON, strip TS annotations, copy assets, emit modules and standalone HTML |
| QA | `tests/` and `scripts/` | Algorithm, prediction, schema, browser, Java and data checks |

## Navigation

The part after `#/` identifies the page, optional slug and optional search parameters. A URL like `#/visualize/binary?input=1%2C4%2C6%3B4` survives a static-host refresh because the server receives only the path before the hash. Each route change runs the previous cleanup, rejects old asynchronous imports using a revision counter and focuses the main landmark. Hash routes share one physical HTML page. When `PUBLIC_URL` is set the canonical and sitemap target that page. Search crawlers and social previews may not distinguish fragments.

## Rendering and motion

The engine knows nothing about HTML. The player schedules one timeout at a time. A view can seek to a frozen frame without replaying all prior calls. Sorting cells are tracked by value and occurrence, so the browser can move them from prior positions. The hero reuses the sorting trace for a parallel projection with lit faces, comparison arcs and three concept keys. Native disclosures open learning tracks. IntersectionObserver updates the roadmap without controlling scroll. Browser view transitions are optional.

A complete trace uses memory proportional to the number of operations times the snapshot size. This makes previous-step and scrub simple. The implementation bounds inputs before creating frames. Studio growth stops at eight, Fibonacci at seven, subsets at four, graph size at eight, general arrays at twelve. Do not lift these limits casually. A larger system could use lazy events, checkpoints and a worker.

## State

One localStorage document per origin carries a schema version. Activity increments for a completed lesson, a submitted answer or an applied input. Accuracy counts all submitted attempts, including retries. Solved means at least one correct answer at any time. A latest miss also adds that item to review until the next correct submission. Mastery is the fraction of distinct track questions solved. Streaks count consecutive local calendar dates ending today or yesterday. Date arithmetic uses the browser calendar, with local noon for offset calculations. The daily challenge indexes the ordered question bank by local date. Editing bank order may change the selection.

The site keeps rendering when storage throws. There is no synchronization across origins or conflict resolution for simultaneous tabs. A browser quota error shows a warning and users can export the in-memory state.

## Build boundaries

Named imports on a single line and named function, class or constant exports make the optional offline linker predictable. It packages the modules listed in dependency order into closures without runtime source evaluation. Add new modules to that list and test both outputs. The standard build preserves ES imports. The server is a local static development aid, never a production backend.
