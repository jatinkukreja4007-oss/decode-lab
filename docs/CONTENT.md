# Publishing a lesson from a reel

1. Check the public reel by hand. Keep the share URL and your own script. Use your own examples and confirm any factual claims. Never upload a private notebook, screenshot, contact list or student submission.
2. For a new lesson run `npm run new -- prefix-sums`. The command makes an ignored draft based on the arrays trace. The starter preserves a working implementation, test input and expected sum. Change the example, lab, Java expression and assertions together if your topic differs. Existing lessons can be edited directly.
3. Give the draft an unused numeric order prefix and place it in `src/content/`. The filename sets order. The stable slug identifies URLs and saved progress. Put prerequisites earlier. Add an optional `reel` field only for a real Instagram reel the creator approves. The lesson and note will show it.
4. Write a measurable outcome, a short intuition, at least three steps, code, relevant best and worst cases, auxiliary space and one edge case. Use the prompts below to review your draft. Reading time is an estimate.
5. Run `npm run validate`, `npm run lint`, `npm test`, `npm run test:java`, `npm run typecheck` and `npm run build`. Open the lesson, note, studio and question on a phone-width screen. Confirm no answer leaks before submission. A new question can be added to the JSON array without changing views.
6. After maintainer review and an authorized release, open the live note, copy its link, and test it in a fresh browser. Use that link in the bio or a manually configured response. Do not send an unpublished localhost URL to learners.

## Field checklist

The reusable template is produced by `scripts/new.mjs`. See `src/content/model.ts` and `src/content/07-binary.json` for the full contract.

- `slug` and every `questions[].id` are unique and URL-safe. Never reuse a deleted ID. Preserve old slugs when changing titles.
- `title`, `track`, `difficulty` (Beginner or Intermediate), `minutes` and `prerequisites` control discovery and recommendations.
- `outcome`, `intuition`, `steps`, `complexity`, `pitfalls` and `source` are plain text. Add provenance to SOURCES.md.
- `lab` must identify an implemented trace. Reuse it when the operations and code lines match. `format` explains the grammar. Keep at least two `presets`. `example` equals the first preset. `expected` equals the last frame’s result as a string.
- `language` is Java, Python or SQL. `code` contains displayable source. Java members are wrapped in a class with java.util imported. `java` contains a trusted test expression and a string expectation. Review executable content before running developer tests. The website never compiles it.
- A question needs a stable ID, difficulty, type, prompt, distinct options, one exact answer, two progressive hints and a rationale. Types are Predict, Concept, Complexity and Implement. Implementation tasks ask for a specific decision with a constraint, test case, worked solution and complexity. Add a prediction regression for new dry runs.
- `pdf` is optional and refers to a real file in `public/sheets`. Regenerate with `python3 scripts/sheets.py` using ReportLab and inspect the full page before committing. Remove a stale PDF field if a lesson changes and you cannot regenerate it. The Print action remains available.

## Stable destinations

The published site base followed by `#/learn/recursion` opens the lesson. Use `#/notes/recursion` for revision, `#/practice/recursion?q=recursion-1` for the question and `#/visualize/recursion?input=3%3Bafter` for a specific trace. Preserve preset order when sharing by preset index.

Suggested message after checking a public link

> Here are the free recursion notes. Try changing the print order in the visualizer, then predict the result before pressing Play. [Insert the verified note link here.]
