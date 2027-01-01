# 🐝 Tree of Bee

**A `Map` that keeps its keys sorted, and grows up with your data.**

[![npm](https://img.shields.io/npm/v/tree-of-bee)](https://www.npmjs.com/package/tree-of-bee)
[![Tests](https://github.com/Shrimpworks/tree-of-bee/actions/workflows/test.yml/badge.svg)](https://github.com/Shrimpworks/tree-of-bee/actions/workflows/test.yml)
![No dependencies](https://img.shields.io/badge/dependencies-none-brightgreen)
![Types included](https://img.shields.io/badge/types-included-blue)
[![MIT license](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

You use it like a `Map`, but it can also give you everything between two keys, the first, the last, or the next ten. With a million text keys, looking up, adding and deleting are **roughly 2 to 4 times faster than in [`sorted-btree`](https://github.com/qwertie/btree-typescript)**, a popular B+tree for JavaScript. That holds in Node and in the engines of Chrome, Firefox and Safari.

- **You already know it.** `get`, `set`, `has`, `delete`, `size` and loops work like in a `Map`
- **Tunes itself.** Changes into another kind of tree when you have a lot of keys
- **Just JavaScript.** No dependencies, nothing to compile, about 11 kB minified and gzipped
- **Any kind of key.** Numbers, text, dates, arrays, even mixed in one tree
- **Typed.** TypeScript types are included

## Install

```bash
npm install tree-of-bee
```

It is young: version 0.1, so things may still change.

## Use

```js
const { TreeOfBee } = require('tree-of-bee') // or: import { TreeOfBee } from 'tree-of-bee'

const scores = new TreeOfBee([[75, 'flip'], [12, 'willy'], [90, 'maya']])

scores.set(60, 'cassandra')
scores.get(90)                               // 'maya'
scores.has(13)                               // false

scores.range({ gte: 50, lt: 80 })            // [[60, 'cassandra'], [75, 'flip']]
scores.range({ reverse: true, limit: 2 })    // [[90, 'maya'], [75, 'flip']]
scores.first()                               // [12, 'willy']

for (const [score, name] of scores) {
  console.log(score, name)                   // from low to high
}
```

## How fast?

Time per operation in Node with **1,000,000 text keys**, in nanoseconds. Lower is better.

| | Add | Look up | Delete | Read 10 in order |
|---|---:|---:|---:|---:|
| **Tree of Bee** | **504** | **684** | **911** | **2,300** |
| `sorted-btree` | 1,525 | 1,796 | 2,202 | 3,796 |
| `js-sdsl` | 1,461 | 1,700 | 1,798 | 7,700 |
| | **2.9 to 3.0× faster** | **2.5 to 2.6× faster** | **2.0 to 2.4× faster** | **1.7 to 3.3× faster** |

The gain is smaller with fewer keys. [See more benchmarks](#more-benchmarks), including where others win.

## Why we built it

It started as a question about [NeDB](https://github.com/dills122/nedb), an embedded database in JavaScript: how fast can its sorted indexes get? We expected to need C and WebAssembly. Then ideas from database research turned out to work so well in plain JavaScript that compiling hardly added anything. So we kept the JavaScript.

[Read how we got there](docs/experiments.md), including what didn't work.

## How it works

| Version | `auto` uses it | What it does |
|---|---|---|
| `fast` | up to 100,000 keys of one type | A B+tree that keeps the start of each key as a number, so it rarely has to compare whole strings |
| `big` | above that | The same, packed into one block of memory. Quicker with a lot of keys |
| `simple` | only with your own order for text | A B+tree with ordinary arrays. Uses the least memory |

The switch happens by itself, and means one pause of 10 to 15 ms. If you know you will have a lot of keys, skip that:

```js
new TreeOfBee(pairs, { version: 'big' })
```

## All methods

**Like a `Map`:** `get(key)`, `set(key, value)`, `has(key)`, `delete(key)`, `clear()`, `size`, `forEach(fn)`, `keys()`, `values()`, `entries()`, and looping with `for … of`. As with a `Map`, you can change the tree while you loop over it.

**Extra:**

| | |
|---|---|
| `new TreeOfBee(pairs, options)` | Both are optional. The pairs can be in any order. It is quickest if they are sorted |
| `range({ gt, gte, lt, lte, reverse, limit })` | An array of `[key, value]` pairs. Everything is optional |
| `entries`, `keys`, `values` with the same options | One at a time, if you don't want them all at once |
| `first()`, `last()` | The pair with the lowest or highest key, or `undefined` |
| `insert(key, value)` | Only adds a key that is new. Gives `false`, and changes nothing, if it is already there |
| `get(key, otherwise)` | What to give if the key isn't there |

To find the nearest key at or below 80: `tree.range({ lte: 80, reverse: true, limit: 1 })[0]`.

**Options:** `version` is `auto` (the default), `simple`, `fast` or `big`. `compareStrings` is your own order for text, which then always uses `simple`. `compareObjects` is the same for arrays and objects, and leaves numbers and text as fast as they are. `compare` is your own order for every key, which is the slowest: `new TreeOfBee(pairs, { compare: (a, b) => b - a })`.

**Keys** can be of any type, also mixed. They are sorted in this order: `undefined`, `null`, numbers, text, booleans, dates, arrays, objects. Two differences from a `Map`: dates, arrays and objects are the same key if their contents are the same, and for objects only the values count, not the names. Don't change a key after you used it.

## When to use something else

- **You don't need order.** Use a `Map`. It is faster and always there.
- **You need quick copies of the whole tree.** `sorted-btree` can do that, this can't.
- **You mostly go through the whole tree**, or memory matters most. Also `sorted-btree`.

## More benchmarks

Nanoseconds per operation, lower is better. The fastest sorted one is in bold. Every package uses its own way to compare keys. `Map` has no order, and is only there to compare.

**Text keys** (16 random characters)

| Keys | | Add | Add in order | Look up | Delete | Read 10 in order | Go through all | Mixed use |
|---:|---|---:|---:|---:|---:|---:|---:|---:|
| 1,000 | Tree of Bee | 540 | **171** | **211** | 532 | **777** | 114 | **456** |
|  | `sorted-btree` | 554 | 452 | 338 | 721 | 1,311 | **77** | 590 |
|  | `js-sdsl` | **505** | 269 | 251 | **463** | 4,220 | 122 | 992 |
|  | `Map` | 97 | 99 | 125 | 73 | – | – | – |
| 100,000 | Tree of Bee | **444** | 158 | **404** | **524** | **1,217** | 66 | **615** |
|  | `sorted-btree` | 780 | 417 | 760 | 942 | 1,923 | **50** | 916 |
|  | `js-sdsl` | 558 | **104** | 668 | 677 | 4,834 | 74 | 1,154 |
|  | `Map` | 112 | 134 | 186 | 104 | – | – | – |
| 1,000,000 | Tree of Bee | **504** | 186 | **684** | **911** | **2,300** | **77** | **892** |
|  | `sorted-btree` | 1,525 | 508 | 1,796 | 2,202 | 3,796 | 98 | 2,225 |
|  | `js-sdsl` | 1,461 | **163** | 1,700 | 1,798 | 7,700 | 119 | 2,345 |
|  | `Map` | 261 | 329 | 650 | 321 | – | – | – |

**Number keys**

| Keys | | Add | Add in order | Look up | Delete | Read 10 in order | Go through all | Mixed use |
|---:|---|---:|---:|---:|---:|---:|---:|---:|
| 1,000 | Tree of Bee | **311** | **90** | **184** | **318** | **512** | 81 | **283** |
|  | `sorted-btree` | 413 | 306 | 204 | 533 | 865 | **58** | 392 |
|  | `js-sdsl` | 424 | 251 | 214 | 363 | 4,114 | 142 | 780 |
|  | `Map` | 106 | 102 | 85 | 81 | – | – | – |
| 100,000 | Tree of Bee | **325** | 96 | **279** | **387** | **924** | 68 | **487** |
|  | `sorted-btree` | 480 | 280 | 369 | 562 | 985 | **44** | 501 |
|  | `js-sdsl` | 388 | **77** | 412 | 497 | 4,327 | 86 | 975 |
|  | `Map` | 108 | 112 | 97 | 101 | – | – | – |
| 1,000,000 | Tree of Bee | **370** | **75** | **435** | **457** | **1,537** | 77 | **516** |
|  | `sorted-btree` | 719 | 221 | 761 | 1,027 | 1,596 | **68** | 916 |
|  | `js-sdsl` | 979 | 154 | 1,251 | 1,365 | 6,536 | 125 | 2,277 |
|  | `Map` | 195 | 197 | 272 | 171 | – | – | – |

**In browsers:** how many times faster than `sorted-btree`, with 1,000,000 text keys

| | System | Add | Look up | Delete | Read 10 in order |
|---|---|---:|---:|---:|---:|
| Chromium (Chrome, Edge) | Linux | 1.8× | 1.9× | 1.7× | 1.4× |
|  | Mac | 2.5× | 2.3× | 2.7× | 1.3× |
| Firefox | Linux | 3.5× | 2.8× | 2.7× | 1.4× |
|  | Mac | 4.1× | 3.3× | 3.3× | 1.7× |
| WebKit (Safari's engine) | Linux | 3.9× | 2.9× | 2.9× | 1.5× |
|  | Mac | 6.4× | 2.6× | 3.6× | 1.8× |

With fewer keys the lead is smaller here too. [All browser numbers](measured/browsers.md).

What stands out:

- **The lead grows with the number of keys.** In Node, looking up is fastest here at every size.
- **Going through everything** is quicker in `sorted-btree`, and it uses less memory for text: 35 bytes per key instead of about 50.
- **Keys that arrive in order** mostly go into `js-sdsl` fastest from 100,000 keys on. Give them to `new TreeOfBee(pairs)` if you have them all at once.
- **Small trees are close.** With 1,000 keys, `js-sdsl` is sometimes a little faster, also in browsers.
- **Long keys with the same beginning**, like `customers/eu-west/000123`, gain less.
- **Several types of key in one app** slow the others down, but hardly Tree of Bee. Every package here saw only one type, which is what suits the others best.

Measured in January 2027 with Node 22.24 on one cloud machine (Intel Xeon, 2.1 GHz), `sorted-btree` 2.2.1 and `js-sdsl` 4.4.2. These are medians of 3 to 5 rounds, and differences under about 15% mean little. The browsers ran on GitHub's shared machines: Chromium 161, Firefox 162 and WebKit 27.2.

[All measurements](measured/README.md) · [The experiments](docs/experiments.md) · [Research and sources](docs/research.md) · [Plan](docs/plan.md) · [Changelog](https://github.com/Shrimpworks/tree-of-bee/blob/main/CHANGELOG.md)

## Working on it

```bash
git clone https://github.com/Shrimpworks/tree-of-bee && cd tree-of-bee
npm install
npm test              # random work on every version, every answer compared with a plain sorted list
npm run test:browser  # the API in Chromium, Firefox and WebKit, after: npx playwright install
npm run test:package  # installs the package like a user would, and checks the types
npm run bench -- --trees bee,sorted-as-is,sdsl --kinds id --sizes 100000
```

- `index.js` is what you import, `trees/` has all trees, also the ones we only used to compare
- `native/` has the C version. `npm run test:all` builds and checks that too, and needs clang, wasm-ld and gcc
- `bench/` measures, and `measured/` has the results
- [Releasing](docs/releasing.md) a new version

## License

[MIT](LICENSE)
