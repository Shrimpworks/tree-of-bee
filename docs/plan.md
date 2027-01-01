# Plan

Plain JavaScript first. No version wins everywhere, so `auto` picks one by the number of keys, and you can choose one yourself.

| Version | For | Now |
|---|---|---|
| Simple | Up to a few hundred keys, long keys with shared beginnings, least memory and least code | `simple` (`plain` in the benchmark) |
| Fast | About a thousand keys to a hundred thousand | `fast` (`heads`) |
| Big | From about a hundred thousand keys. Clearly better at a million | `big` (`flat`) |
| Any of them with a `Map` | Mostly exact lookups, memory to spare | Only in the benchmark (`heads+map`) |

## Done

- Found from which size each version wins: see the table in the [README](../README.md)
- Tried two fixes for long shared beginnings. Neither helped
- Found out why `heads` looked slow with a million keys: one memory cleanup during the measurement
- Building from sorted keys in one go
- One small API, and switching by itself
- A name: `tree-of-bee` was free on npm in January 2027

## Next

1. Measure in browsers: Chromium, Firefox and Safari's engine. The sizes at which `auto` switches come from Node.
2. Let `auto` stay with `simple` for long keys with shared beginnings, if that can be seen cheaply.
3. Several values per key, which NeDB needs for indexes that aren't unique.
4. Give keys back from `range` and `forEach`, not only values.
5. Find out why short ranges are slow with a million numbers.
6. Publish on npm.

## Later, maybe

- ART in WebAssembly, for text keys
- Plug a version into NeDB and measure a real `find` and `insert`
