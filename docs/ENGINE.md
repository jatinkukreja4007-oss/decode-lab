# Decode Engine v1

The public source entry point is `src/engine/index.ts`. The build emits an independent ES module at `dist/engine/index.js`. Import either into a compatible local project and preserve the MIT license. No npm package has been published. Run `npm run example` for a standalone binary-search trace.

```js
import {trace, Player} from './dist/engine/index.js'

const tape = trace('two-sum', '3,3;6')
const player = new Player(tape, p => console.log(p.current.explanation))
console.log(tape.steps[0])
player.seek(player.last)
console.log(player.current.state.result) // [0, 1]
player.dispose()
```

## Contract

`trace(id, input)` returns a deeply frozen `{version:1, id, input, steps}`. Unknown IDs and malformed or excessive inputs throw before playback. A step has a one-based `line` into the lesson code, an `operation`, a plain-language `explanation`, local `variables` and a `state` snapshot.

| Field | Meaning |
| --- | --- |
| values, focus | Display items and zero-based active positions |
| stack | Frames from outermost to newest, or BFS queue with front first |
| map, marks | Key/value annotations and named pointers |
| links, visited | Pairs of position indices and visited indices in order |
| result | Printable output, possibly empty before completion |

`new Player(tape, onChange)` starts paused at `index` zero. Render `current` once on initialization. The callback receives the player after changes. `last` is the final valid index. `play()` resumes, `pause()` keeps position, `next()` and `previous()` move one step, `seek(integer)` clamps and pauses, `reset()` seeks to zero, `speed(rate)` accepts 0.5, 1, 1.5, 2 or 4, and `dispose()` clears timers. At the last frame call reset before replay. The nominal interval is 920 ms divided by rate.

## Inputs

Use the exact lowercase slug. JSON files list the full grammar, constraints and presets. Commas separate values, semicolons separate fields. Empty array fields are valid. Numeric array entries are −99 through 99.

| Examples | Meaning |
| --- | --- |
| `digits` with `-120`, `gcd` with `48;18`, `divisors` with `36` | Signed reversal with overflow flag, Euclid, factor pairs |
| `growth` with `4;branching` | Count leaves. Other modes are sequential, nested and halving |
| `recursion` with `3;after`, `factorial`, `fibonacci` or `subsets` with `3` | Call order and bounded recursion |
| `arrays`, `bubble`, `selection`, `insertion`, `merge` or `frequency` with `4,1,4` | Array transforms and counts |
| `linear`, `binary` or `two-sum` with `1,4,5;5` | Search or complement lookup |
| `stack` or `queue` with `4,9,out`, `linked` with `3,5;1;4` | Deque log or list insertion |
| `tree` with `2,1,3`, `bfs` or `dfs` with `4;0-1,0-2,1-3;0` | Complete tree or undirected graph, neighbors in edge-entry order |
| `pandas` with `loc;F`, `numpy` with `1,2,3;index;-1` or `1,2,3;0;2`, `sql` with `9,9,6` | Selected data semantics |

## Extend with a maximum scan

As a first example, insert this branch before the unknown-ID branch in `trace`. The existing field count defaults to one. The snippet assumes a matching four-line Java method. It is an extension exercise, outside the shipped catalog.

```ts
} else if (id === 'maximum') {
  const a = list(raw)
  requireInput(a.length > 0, 'Give at least one value.')
  state.values = a
  let best = a[0]
  emit(2, 'Initialize', 'Start at the first value.', {best}, [0])
  for (let i = 1; i < a.length; i++) {
    best = Math.max(best, a[i])
    emit(3, 'Compare', 'Keep the larger value.', {i, best}, [i])
  }
  finish(4, best, 'Every position was checked.')
```

```java
static int maximum(int[] a) {
  int best = a[0];
  for (int i=1; i<a.length; i++) best=Math.max(best,a[i]);
  return best; }
```

Test `-4,-1,-1`, `0` and an empty input. Check the error on empty, answer −1 on duplicates, changing focus and final value. Add the lesson and Java check, then test the animation forward and backward. Reuse the standard cells unless the representation needs edges or a table. Avoid breaking existing step fields. Add a version and migration note before an incompatible change.
