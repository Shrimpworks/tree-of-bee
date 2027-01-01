# 🐝 Tree of Bee

**A fast sorted map for JavaScript that grows up with your data.**

[![Tests](https://github.com/Shrimpworks/tree-of-bee/actions/workflows/test.yml/badge.svg)](https://github.com/Shrimpworks/tree-of-bee/actions/workflows/test.yml)
![No dependencies](https://img.shields.io/badge/dependencies-none-brightgreen)
![Types included](https://img.shields.io/badge/types-included-blue)
[![MIT license](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

A `Map` finds things quickly, but it can't give you everything between two keys. Tree of Bee can. It keeps your keys sorted, and with a million text keys it is **2 to 3 times faster than [`sorted-btree`](https://github.com/qwertie/btree-typescript)**, a popular B+tree for JavaScript.

- **Tunes itself.** Starts small and simple, and changes into a faster kind of tree as you add more
- **Just JavaScript.** No dependencies, nothing to compile, under 10 kB minified and gzipped
- **Any kind of key.** Numbers, text, dates, arrays, even mixed in one tree
- **Typed.** TypeScript types are included

## Install

```bash
npm install github:Shrimpworks/tree-of-bee
```

Not on npm yet. It is young: version 0.1, so things may still change.

## Use

```js
const { TreeOfBee } = require('tree-of-bee')

const bees = new TreeOfBee()

bees.insert('maya', { job: 'scout' })
bees.insert('willy', { job: 'napping' })
bees.insert('flip', { job: 'music' })

bees.get('maya')                      // { job: 'scout' }
bees.range({ $gte: 'f', $lt: 'n' })   // flip and maya, in order
bees.delete('willy')                  // true
bees.size                             // 2
```

Already have your data? Load it in one go, which is much faster if it is sorted:

```js
const scores = TreeOfBee.from([[90, 'maya'], [75, 'flip'], [12, 'willy']])
scores.range({ $gt: 50 })             // ['flip', 'maya']
```

## How fast?

Time per operation with **1,000,000 text keys**, in nanoseconds. Lower is better.

| | Insert | Look up | Delete | Read 10 in order |
|---|---:|---:|---:|---:|
| **Tree of Bee** | **505** | **730** | **921** | **1,721** |
| `sorted-btree` | 1,569 | 1,783 | 2,168 | 3,409 |
| `js-sdsl` | 1,351 | 1,551 | 1,665 | 6,165 |
| | **2.7 to 3.1× faster** | **2.1 to 2.4× faster** | **1.8 to 2.4× faster** | **2 to 3.6× faster** |

The gain is smaller with fewer keys. [See more benchmarks](#more-benchmarks), including where others win.

## Why we built it

It started as a question about [NeDB](https://github.com/dills122/nedb), an embedded database in JavaScript: how fast can its sorted indexes get? We expected to need C and WebAssembly. Then ideas from database research turned out to work so well in plain JavaScript that compiling hardly added anything. So we kept the JavaScript.

[Read how we got there](docs/experiments.md), including what didn't work.

## How it works

| Keys of one type | Version | What it does |
|---:|---|---|
| up to 500 | `simple` | A B+tree with ordinary arrays |
| up to 100,000 | `fast` | Keeps the start of each key as a number, so it rarely has to compare whole strings |
| more | `big` | Packs the tree into one block of memory, which is quicker to search and leaves less to clean up |

The switch happens by itself. It means one short pause: about 0.3 ms at 500 keys and 10 to 15 ms at 100,000. If you know you will have a lot of keys, skip that:

```js
new TreeOfBee({ version: 'big' })
```

## All methods

| | |
|---|---|
| `new TreeOfBee({ version, compareStrings })` | `version`: `auto` (default), `simple`, `fast` or `big`. `compareStrings`: your own order for text, which then always uses `simple` |
| `TreeOfBee.from(pairs, options)` | A tree from `[key, value]` pairs in any order. Throws if a key appears twice |
| `get(key)` | The value, or `undefined` |
| `insert(key, value)` | `true` if added. `false` if the key was already there, and then nothing changes |
| `delete(key)` | `true` if removed, `false` if it wasn't there |
| `range({ $gt, $gte, $lt, $lte })` | An array with the values in between, in order. Leave out a side to have no limit there |
| `forEach(fn)` | Calls `fn` with every value, in order |
| `size`, `clear()` | The number of keys, and remove everything |

Different types of keys are sorted in this order: `undefined`, `null`, numbers, text, booleans, dates, arrays, objects.

## When to use something else

- **You don't need order.** Use a `Map`. It is faster and always there.
- **You need quick copies of the whole tree.** `sorted-btree` can do that, this can't.
- **You need the keys back.** `range` and `forEach` only give values, so keep the key in the value.
- **You need several values per key.** Use an array as the value for now.

## More benchmarks

Nanoseconds per operation, lower is better. The fastest sorted one is in bold. Every package uses its own way to compare keys. `Map` has no order, and is only there to compare.

**Text keys** (16 random characters)

| Keys | | Insert | Insert in order | Look up | Delete | Read 10 in order | Mixed use |
|---:|---|---:|---:|---:|---:|---:|---:|
| 1,000 | Tree of Bee | 682 | 353 | **225** | 483 | **591** | **371** |
|  | `sorted-btree` | 558 | 432 | 332 | 708 | 1,090 | 557 |
|  | `js-sdsl` | **475** | **260** | 266 | **427** | 3,107 | 794 |
|  | `Map` | 95 | 100 | 132 | 73 | – | – |
| 100,000 | Tree of Bee | **462** | 208 | **431** | **604** | **1,017** | **576** |
|  | `sorted-btree` | 766 | 413 | 797 | 937 | 1,744 | 917 |
|  | `js-sdsl` | 538 | **101** | 668 | 685 | 3,918 | 1,031 |
|  | `Map` | 111 | 129 | 182 | 101 | – | – |
| 1,000,000 | Tree of Bee | **505** | 265 | **730** | **921** | **1,721** | **805** |
|  | `sorted-btree` | 1,569 | 466 | 1,783 | 2,168 | 3,409 | 2,077 |
|  | `js-sdsl` | 1,351 | **159** | 1,551 | 1,665 | 6,165 | 2,824 |
|  | `Map` | 207 | 290 | 584 | 283 | – | – |

**Number keys**

| Keys | | Insert | Insert in order | Look up | Delete | Read 10 in order | Mixed use |
|---:|---|---:|---:|---:|---:|---:|---:|
| 1,000 | Tree of Bee | 489 | 245 | **172** | **248** | **347** | **233** |
|  | `sorted-btree` | **361** | 284 | 182 | 481 | 600 | 345 |
|  | `js-sdsl` | 382 | **230** | 197 | 348 | 2,886 | 639 |
|  | `Map` | 100 | 99 | 84 | 74 | – | – |
| 100,000 | Tree of Bee | **348** | 159 | **269** | **469** | **761** | **478** |
|  | `sorted-btree` | 481 | 265 | 382 | 581 | 893 | 480 |
|  | `js-sdsl` | 391 | **80** | 426 | 471 | 3,614 | 881 |
|  | `Map` | 117 | 121 | 106 | 106 | – | – |
| 1,000,000 | Tree of Bee | **368** | 165 | **512** | **483** | 2,870 | **619** |
|  | `sorted-btree` | 763 | 223 | 770 | 1,018 | **1,455** | 911 |
|  | `js-sdsl` | 1,177 | **163** | 1,449 | 1,545 | 5,951 | 1,996 |
|  | `Map` | 188 | 191 | 254 | 160 | – | – |

What stands out:

- **Lookups are never slower here**, and the lead grows with the number of keys.
- **Filling a small tree is slower.** With 1,000 keys it has just switched, and has to earn that back.
- **Keys that arrive in order** go into `js-sdsl` fastest. Use `TreeOfBee.from` if you have them all at once.
- **Short ranges with a million numbers** are quicker in `sorted-btree`. We don't know why yet.
- **Text keys take more memory** than in `sorted-btree`: about 50 bytes per key instead of 35.
- **Long keys with the same beginning**, like `customers/eu-west/000123`, gain less.

Measured in January 2027 with Node 22.24 on one cloud machine (Intel Xeon, 2.1 GHz), `sorted-btree` 2.2.1 and `js-sdsl` 4.4.2. These are medians of 3 to 5 rounds, and differences under about 15% mean little. We checked that it works in Chromium, but didn't measure speed in browsers yet.

[All measurements](measured/README.md) · [The experiments](docs/experiments.md) · [Research and sources](docs/research.md) · [Plan](docs/plan.md)

## Working on it

```bash
git clone https://github.com/Shrimpworks/tree-of-bee && cd tree-of-bee
npm install
npm test        # random work on every version, every answer compared with a plain sorted list
npm run bench -- --trees bee,sorted-as-is,sdsl --kinds id --sizes 100000
```

- `index.js` is what you import, `trees/` has all trees, also the ones we only used to compare
- `native/` has the C version. `npm run test:all` builds and checks that too, and needs clang, wasm-ld and gcc
- `bench/` measures, and `measured/` has the results

## License

[MIT](LICENSE)
