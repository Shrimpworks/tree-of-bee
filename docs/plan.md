# Plan

Plain JavaScript first. No version wins everywhere, so `auto` picks one by the number of keys, and you can choose one yourself.

| Version | For | In the benchmark |
|---|---|---|
| `simple` | Least memory, long keys with shared beginnings. `auto` doesn't use it | `plain` |
| `fast` | Up to about a hundred thousand keys | `heads` |
| `big` | More than that. Clearly better at a million | `flat` |
| With a `Map` next to it | Mostly exact lookups, memory to spare | Only there: `heads+map` |

## Done

- Found from which size each version wins: see the table in the [README](../README.md)
- Tried two fixes for long shared beginnings. Neither helped
- Found out why `heads` looked slow with a million keys: one memory cleanup during the measurement
- Building from sorted keys in one go
- Ranges that search once instead of twice, and adding keys in order without searching
- Tried keeping values per node in `big`. Ranges got about 30% faster, but mixed use about half as fast, so no
- An API like `Map`, and switching by itself
- A name: `tree-of-bee` was free on npm in January 2027

## Next

1. Measure in browsers: Chromium, Firefox and Safari's engine. The sizes at which `auto` switches come from Node.
2. Let `auto` stay with `simple` for long keys with shared beginnings, if that can be seen cheaply.
3. Several values per key, which NeDB needs for indexes that aren't unique.
4. Make `forEach` faster, and use less memory for text.
5. Publish on npm: see [Releasing](releasing.md).

## Later, maybe

- ART in WebAssembly, for text keys
- Plug a version into NeDB and measure a real `find` and `insert`
