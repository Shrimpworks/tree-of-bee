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
- Measured in browsers: see [the numbers](../measured/browsers.md). Switching at 100,000 keys suits them too
- Measured inside NeDB: inserting, updating and removing take [about half the time](https://github.com/dills122/nedb/blob/claude/btree-experiments/experiments/btree/nedb/README.md)
- Published on npm in January 2027: see [Releasing](releasing.md)

## Next

1. Let `auto` stay with `simple` for long keys with shared beginnings, if that can be seen cheaply.
2. Use it in NeDB, after its 3.0.0. A list per key turned out to be enough for indexes that aren't unique.
3. Make `forEach` faster, and use less memory for text.

## Later, maybe

- ART in WebAssembly, for text keys
