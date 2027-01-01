# 🐝 Tree of Bee

**A `Map` that keeps its keys sorted, and grows up with your data.**

[![Tests](https://github.com/Shrimpworks/tree-of-bee/actions/workflows/test.yml/badge.svg)](https://github.com/Shrimpworks/tree-of-bee/actions/workflows/test.yml)
![No dependencies](https://img.shields.io/badge/dependencies-none-brightgreen)
![Types included](https://img.shields.io/badge/types-included-blue)
[![MIT license](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

You use it like a `Map`, but it can also give you everything between two keys, the first, the last, or the next ten. With a million text keys, looking up, adding and deleting are **2 to 3 times faster than in [`sorted-btree`](https://github.com/qwertie/btree-typescript)**, a popular B+tree for JavaScript.

- **You already know it.** `get`, `set`, `has`, `delete`, `size` and loops work like in a `Map`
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

Time per operation with **1,000,000 text keys**, in nanoseconds. Lower is better.

| | Add | Look up | Delete | Read 10 in order |
|---|---:|---:|---:|---:|
| **Tree of Bee** | **513** | **728** | **919** | **2,562** |
| `sorted-btree` | 1,504 | 1,579 | 1,894 | 3,255 |
| `js-sdsl` | 1,232 | 1,567 | 1,545 | 6,628 |
| | **2.4 to 2.9× faster** | **2.2× faster** | **1.7 to 2.1× faster** | **1.3 to 2.6× faster** |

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

**Options:** `version` is `auto` (the default), `simple`, `fast` or `big`. `compareStrings` is your own order for text, which then always uses `simple`.

**Keys** can be of any type, also mixed. They are sorted in this order: `undefined`, `null`, numbers, text, booleans, dates, arrays, objects. Two differences from a `Map`: dates, arrays and objects are the same key if their contents are the same, and for objects only the values count, not the names. Don't change a key after you used it.

## When to use something else

- **You don't need order.** Use a `Map`. It is faster and always there.
- **You need quick copies of the whole tree.** `sorted-btree` can do that, this can't.
- **You mostly read ranges of numbers.** `sorted-btree` is quicker at that.

## More benchmarks

Nanoseconds per operation, lower is better. The fastest sorted one is in bold. Every package uses its own way to compare keys. `Map` has no order, and is only there to compare.

**Text keys** (16 random characters)

| Keys | | Add | Add in order | Look up | Delete | Read 10 in order | Mixed use |
|---:|---|---:|---:|---:|---:|---:|---:|
| 1,000 | Tree of Bee | 683 | 389 | **237** | 494 | **1,090** | **437** |
|  | `sorted-btree` | 550 | 418 | 334 | 714 | 1,193 | 562 |
|  | `js-sdsl` | **483** | **258** | 239 | **410** | 4,217 | 923 |
|  | `Map` | 95 | 100 | 132 | 73 | – | – |
| 100,000 | Tree of Bee | **469** | 231 | **421** | **556** | **1,590** | **651** |
|  | `sorted-btree` | 750 | 407 | 757 | 928 | 1,808 | 869 |
|  | `js-sdsl` | 517 | **94** | 625 | 632 | 4,712 | 1,105 |
|  | `Map` | 111 | 129 | 182 | 101 | – | – |
| 1,000,000 | Tree of Bee | **513** | 299 | **728** | **919** | **2,562** | **927** |
|  | `sorted-btree` | 1,504 | 406 | 1,579 | 1,894 | 3,255 | 1,962 |
|  | `js-sdsl` | 1,232 | **142** | 1,567 | 1,545 | 6,628 | 2,963 |
|  | `Map` | 207 | 290 | 584 | 283 | – | – |

**Number keys**

| Keys | | Add | Add in order | Look up | Delete | Read 10 in order | Mixed use |
|---:|---|---:|---:|---:|---:|---:|---:|
| 1,000 | Tree of Bee | 542 | 316 | **179** | 342 | 871 | **285** |
|  | `sorted-btree` | 366 | 298 | 180 | 506 | **812** | 359 |
|  | `js-sdsl` | **362** | **227** | 186 | **316** | 3,593 | 695 |
|  | `Map` | 100 | 99 | 84 | 74 | – | – |
| 100,000 | Tree of Bee | **348** | 159 | **283** | **379** | 1,935 | 588 |
|  | `sorted-btree` | 423 | 242 | 317 | 506 | **921** | **459** |
|  | `js-sdsl` | 367 | **71** | 398 | 445 | 4,021 | 945 |
|  | `Map` | 117 | 121 | 106 | 106 | – | – |
| 1,000,000 | Tree of Bee | **373** | 174 | **530** | **489** | 3,775 | **781** |
|  | `sorted-btree` | 618 | 190 | 621 | 849 | **1,339** | 816 |
|  | `js-sdsl` | 919 | **156** | 1,164 | 1,301 | 6,097 | 2,040 |
|  | `Map` | 188 | 191 | 254 | 160 | – | – |

What stands out:

- **Looking up is as fast or faster** at every size, and the lead grows with the number of keys.
- **Filling a small tree is slower.** With 1,000 keys it has just switched, and has to earn that back.
- **Short ranges of numbers** are quicker in `sorted-btree`.
- **Keys that arrive in order** go into `js-sdsl` fastest. Give them to `new TreeOfBee(pairs)` if you have them all at once.
- **Text keys take more memory** than in `sorted-btree`: about 50 bytes per key instead of 35.
- **Long keys with the same beginning**, like `customers/eu-west/000123`, gain less.

Measured in January 2027 with Node 22.24 on one cloud machine (Intel Xeon, 2.1 GHz), `sorted-btree` 2.2.1 and `js-sdsl` 4.4.2. These are medians of 3 to 5 rounds, and differences under about 15% mean little. We checked that it works in Chromium, but didn't measure speed in browsers yet.

[All measurements](measured/README.md) · [The experiments](docs/experiments.md) · [Research and sources](docs/research.md) · [Plan](docs/plan.md) · [Changelog](https://github.com/Shrimpworks/tree-of-bee/blob/main/CHANGELOG.md)

## Working on it

```bash
git clone https://github.com/Shrimpworks/tree-of-bee && cd tree-of-bee
npm install
npm test              # random work on every version, every answer compared with a plain sorted list
npm run test:package  # installs the package like a user would, and checks the types
npm run bench -- --trees bee,sorted-as-is,sdsl --kinds id --sizes 100000
```

- `index.js` is what you import, `trees/` has all trees, also the ones we only used to compare
- `native/` has the C version. `npm run test:all` builds and checks that too, and needs clang, wasm-ld and gcc
- `bench/` measures, and `measured/` has the results
- [Releasing](docs/releasing.md) a new version

## License

[MIT](LICENSE)
