# Plan

Plain JavaScript first. The idea is to offer a choice, because no version wins everywhere. Whether these become separate versions or one that chooses for itself depends on what we measure.

| Version | For | Now |
|---|---|---|
| Simple | Small indexes, least memory and least code | `plain` |
| Fast | Most uses | `heads` |
| Big | Hundreds of thousands of keys and up | `flat` |
| Any of them with a `Map` | Mostly exact lookups, memory to spare | `heads+map` |

## Next

1. Find from which size `flat` really wins. So far it was only measured with 100,000 and 1,000,000 keys.
2. Fix keys with long shared beginnings, where the clever versions gain nothing at 100,000 keys.
3. Build from sorted keys in one go, for opening a database.
4. Measure in browsers: Chromium, Firefox and Safari's engine.
5. One small API for all versions, then decide on a name and whether to publish.

## Later, maybe

- ART in WebAssembly, for text keys
- Plug a version into NeDB and measure a real `find` and `insert`
