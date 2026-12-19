# Decode Lab

**Don't memorize. Decode.** A local-first programming lab by [Jatin Kukreja](https://github.com/jatinkukreja4007-oss) · [@decodewith.jatin](https://www.instagram.com/decodewith.jatin/)

**1.0.0-rc.1 · 19 December 2026.** This is a release candidate for maintainer review. The public repository, Pages deployment, releases and issue tracker are pending. No GitHub action is required to use the app.

![Decode Lab homepage](docs/screenshots/Decode-Lab-Desktop.jpg)

## Run it

Use **Node 24.12 or later in the Node 24 line** and npm 11. From the folder containing the package manifest, run the following in Terminal, PowerShell or VS Code.

```sh
npm ci --offline --ignore-scripts --no-audit
npm run dev
```

Open [the local preview](http://127.0.0.1:4173/). Stop it with Ctrl+C. The dev command builds once and starts a small loopback server. Run `npm run build` again after edits and reload. `npm run preview` serves an existing build without changing it. The build replaces only `dist/`. There is no package download, remote font, secret, telemetry, subscription or backend.

**No Node installed?** Open the accompanying `Decode-Lab.html` in a modern browser. The full offline edition includes all routes, PDFs, icons, code and fonts. The normal website entry is `dist/index.html` and needs HTTP. On file URLs the browser may restrict clipboard access or persistence. The portable edition copies route fragments to avoid exposing your filesystem path. Use HTTP for shareable links, predictable origin storage and development.

## Try a complete study session

1. Choose Learn and search for **Binary search**. Bookmark the lesson and click **Trace this example**.
2. Apply `1,2,3,7,10;7`. Predict which half will be discarded. Step, scrub or play to the end and verify index 3. Try `4,2;2` to see the sorted-input guard.
3. Open Practice and answer the first question. Submit a wrong answer, review the explanation, retry, then check My Progress. A reveal or timeout carries no score.
4. Read Notes, download the A4 sheet or print the article. Return to the lesson, mark it complete and reload My Progress. Use Settings to export your own versioned backup.

## What ships

- Six tracks with 26 lessons, 26 corresponding notes and 26 editable simulations. Topics cover Java basics, searching and sorting, recursion and backtracking, maps and linear structures, trees, graphs and a Data Lab.
- A live SVG sorting machine and a shared trace player with line highlights, variables, call stack, output, keyboard controls and bounded share links.
- 78 original questions including 39 output predictions and 16 complexity questions. Two hints, retry, optional 60-second timing, daily selection, implementation choices and explanations.
- Four printable PDF sheets for binary search, bubble sort, recursion and Two Sum. All articles support print styles.
- Light and dark themes, reduced motion, progress, review queue, local calendar, bookmarks, export/import and reset.
- The browser simulates selected operations. Java examples are class members, Python examples show Pandas and NumPy syntax, and SQL uses SQLite semantics. There is no arbitrary code execution, cloud profile, leaderboard or AI tutor.
- [Feature matrix and verification limits](docs/VERIFICATION.md) · [Mobile screenshot](docs/screenshots/Decode-Lab-Mobile.jpg) · [Studio screenshot](docs/screenshots/Decode-Lab-Visualizer.jpg)

## How it fits together

```mermaid
flowchart TD
  A[Lesson JSON] --> V[Schema and example checks]
  V --> C[Generated catalog]
  C --> R[Hash router]
  R --> L[Lessons and notes]
  R --> Q[Question bank]
  R --> W[Visualizer Studio]
  I[Bounded input] --> E[Decode Engine]
  E --> P[Immutable steps and player]
  P --> W
  P --> H[Home sorting machine]
  L --> B[Local progress]
  Q --> B
  W --> B
  B --> S[Recommendations and review]
```

The core is TypeScript. The UI uses browser-native ES modules, semantic HTML, SVG and CSS. Node strips types from two runtime modules, validates content and packages the website. This adaptation keeps the build reproducible without a package registry. It trades React's component model and Vite's tooling for explicit DOM updates, event cleanup and a small project-specific offline packer. Studio, article/practice and personal pages load on demand over HTTP. The offline file intentionally contains all of them. See [architecture](docs/ARCHITECTURE.md) and the [engine API](docs/ENGINE.md).

## Verify an edit

```sh
npm run validate
npm run lint
npm test
npm run test:java
npm run build
npm run example
```

Java checks need JDK 21. The build and unit tests need only Node. Lint is a project-specific syntax, formatting, asset and safety check. Node type stripping does not perform semantic type checking. When the optional development tools are already installed, run `npm run typecheck` and, with preview running in another terminal, `npm run test:browser`. For future authorized development with package registry access, the following installs temporary QA tools without changing the production lock.

```sh
npm install --ignore-scripts --no-save --package-lock=false typescript@5.9.3 playwright@1.62.1
npm run typecheck
npx --no-install playwright install chromium
npm run test:browser
```

Use the test instructions in [verification](docs/VERIFICATION.md) for an alternative in-browser harness and optional Python checks. CI installs QA tools in its own job. Review external workflow usage and account quotas before enabling it.

## Add a reel or new lesson

Run `npm run new -- prefix-sums`. Write and test the lesson, practice question and note using [the content guide](docs/CONTENT.md). For an existing topic, edit just its JSON. Add a real reel URL only after the reel is published. Match the worked example to the simulation, keep slugs stable, run the checks and review the deployed page after a future release. A topic link such as `#/learn/recursion` or `#/notes/recursion` goes after the site base URL. Paste verified public links into a bio or an existing auto-DM manually. This project never connects to Instagram.

## Maintainer references

- [Git setup, release and Pages steps](docs/RELEASE.md) · [Maintainer playbook](docs/MAINTAINER.md) · [Evidence log](docs/EVIDENCE.md)
- [Contributing](CONTRIBUTING.md) · [First contribution](docs/FIRST-CONTRIBUTION.md) · [Code of conduct](CODE_OF_CONDUCT.md) · [Security](SECURITY.md)
- [Roadmap](ROADMAP.md) · [Changelog](CHANGELOG.md) · [Privacy](docs/PRIVACY.md) · [Accessibility](docs/ACCESSIBILITY.md)
- [Interview walkthrough](docs/INTERVIEW.md) · [Sources and asset licenses](docs/SOURCES.md) · [MIT license](LICENSE) · [Third-party notices](NOTICE)
