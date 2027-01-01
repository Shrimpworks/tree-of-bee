# Plan

Plain JavaScript first. The idea is to offer a choice, because no version wins everywhere. Whether these become separate versions or one that chooses for itself depends on what we measure.

| Version | For | Now |
|---|---|---|
| Simple | Up to a few hundred keys, long keys with shared beginnings, least memory and least code | `plain` |
| Fast | About a thousand keys to a hundred thousand | `heads` |
| Big | From about a hundred thousand keys. Clearly better at a million | `flat` |
| Any of them with a `Map` | Mostly exact lookups, memory to spare | `heads+map` |

## Done

- Found from which size each version wins: see the table in the [README](../README.md)
- Tried two fixes for long shared beginnings. Neither helped

## Next

1. Find out why `heads` is slow in the app-like mix with a million numbers or ids. `flat` takes 650 to 750 ns there, `heads` more than 2,000.
2. Build from sorted keys in one go, for opening a database.
3. Measure in browsers: Chromium, Firefox and Safari's engine.
4. One small API for all versions. Decide then whether a tree can switch by itself as it grows, or the user picks.
5. Decide on a name and whether to publish.

## Later, maybe

- ART in WebAssembly, for text keys
- Plug a version into NeDB and measure a real `find` and `insert`
