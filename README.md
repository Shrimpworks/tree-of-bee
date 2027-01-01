# Tree of Bee

**A B-tree that grows up with your data.** It keeps keys sorted, starts out simple while it is small, and turns into a faster kind of tree by itself as it grows. Plain JavaScript, nothing to compile.

Early days: not published, and only measured in Node.

```js
const { TreeOfBee } = require('./index')

const bees = new TreeOfBee()
bees.insert('maya', { job: 'scout' })   // true. false if the key is already there
bees.insert('willy', { job: 'napping' })
bees.get('maya')                        // { job: 'scout' }
bees.range({ $gte: 'm', $lt: 'n' })     // all values in between, in order
bees.forEach(bee => console.log(bee))   // everything, in order
bees.delete('willy')                    // true

TreeOfBee.from([['b', 2], ['a', 1]])    // from many pairs at once
new TreeOfBee({ version: 'big' })       // choose a version yourself
```

| Version | `auto` uses it | Inside |
|---|---|---|
| `simple` | up to 500 keys of a type | ordinary arrays |
| `fast` | up to 100,000 | key starts kept as numbers |
| `big` | above that | everything in one block of memory |

Numbers and text each have a tree of their own, and dates count separately too. So each switches when it is big enough.

**What does switching cost?** One pause, of about 0.3 ms at 500 keys and 10 to 15 ms at 100,000 (up to 19 ms seen). It never switches back, unless the tree becomes empty. Once it has switched, `auto` is about as fast as the version it uses. Inserting 100,000 ids takes some 20% longer in total than with `big` from the start.

---

# The research: how fast can a sorted tree for JavaScript get?

Experiments with sorted trees (B+trees), for fun and learning. It started as a question about [NeDB](https://github.com/dills122/nedb), an embedded JavaScript database, whose indexes are sorted trees.

- [All measurements](measured/README.md)
- [Research](docs/research.md): what others do, and whether it fits JavaScript
- [Plan](docs/plan.md): what comes next

## Short answer

**A better design in plain JavaScript gains far more than compiling does.** With 100,000 ids, our JavaScript tree is more than twice as fast as `sorted-btree`. Writing the same design in C makes inserts and deletes faster again, but lookups hardly.

Nanoseconds per operation, lower is better. All of these are complete trees: they delete, hold mixed types of keys, and accept a custom string order.

| 100,000 ids | insert | look up | delete | app-like mix | bytes per key |
|---|---:|---:|---:|---:|---:|
| `avl`: NeDB today | 1,931 | 1,679 | 2,760 | 2,294 | 153 |
| `sorted`: `sorted-btree` | 949 | 931 | 1,104 | 1,068 | 35 |
| `plain`: ours, ordinary arrays | 512 | 586 | 686 | 689 | 32 |
| `heads`: ours, key starts as numbers | 421 | 384 | 548 | 500 | 54 |
| `flat`: the same in one block of memory | 372 | 392 | 538 | 497 | 53 |
| `wasm`: the same in C, WebAssembly | 325 | 371 | 337 | 452 | 63 |
| `native`: the same in C, Node module | 291 | 355 | 335 | 437 | 72 |
| `Map`: no order, only to compare | 113 | 189 | 106 | – | 37 |

| 1,000,000 ids | insert | look up | delete | app-like mix |
|---|---:|---:|---:|---:|
| `avl` | 4,323 | 3,690 | 5,846 | 5,043 |
| `sorted` | 2,035 | 2,274 | 2,810 | 2,731 |
| `plain` | 1,228 | 1,660 | 1,791 | 1,924 |
| `heads` | 723 | 1,029 | 1,145 | 3,013 (includes one memory cleanup, see below) |
| `flat` | 496 | 777 | 978 | 816 |
| `wasm` | 632 | 867 | 791 | 903 |
| `native` | 463 | 843 | 830 | 864 |

Small differences mean nothing here: treat anything under about 15% as equal. All numbers are in [measured](measured/README.md).

**No version wins everywhere**, so there is room for more than one. Lookup and insert of ids, by size:

| Keys | `plain` | `heads` | `flat` | Best pick |
|---:|---:|---:|---:|---|
| 100 | 401 / 838 | 446 / 1,341 | 406 / 1,334 | `plain` |
| 1,000 | 273 / 451 | 203 / 427 | 204 / 473 | `heads` |
| 10,000 | 388 / 625 | 281 / 555 | 350 / 557 | `heads` |
| 100,000 | 617 / 529 | 411 / 435 | 360 / 380 | `flat`, by a little |
| 300,000 | 912 / 665 | 554 / 476 | 506 / 416 | `flat`, by a little |
| 1,000,000 | 1,506 / 1,079 | 865 / 675 | 684 / 446 | `flat` |

These come from another run than the tables above, so they differ a little.

## What helped

- **Comparing with `<` directly** (`plain`). NeDB's comparison checks the type of both keys every time. Our tree remembers that all keys have one type, and skips that.
- **Key starts as numbers** (`heads`). Six characters of each key are kept as one number, next to each other. Most comparisons then never touch the string. Lookups of ids: 586 to 384.
- **A tree per type of key** (`trees/split.js`). NeDB sorts by type first anyway. This is what lets trees that only know numbers or strings handle everything. Mixed keys, lookup: 1,022 to 474.
- **One block of memory** (`flat`). Hardly matters at 100,000 keys, but at a million ids inserts go from 723 to 496.
- **A `Map` next to the tree** (`heads+map`). Exact lookups of ids go from 384 to 236. Inserts get about a third slower, and it takes some 36 bytes more per key.
- **Counting instead of halving, with SIMD**, in WebAssembly with number keys. SIMD compares several numbers at once. Lookup: 277 to 190. With ids there was no clear gain from SIMD.

- **Building in one go** from sorted keys. A million ids: 65 ms instead of 179 for `flat`, 38 instead of 223 for `plain`. `heads` gains almost nothing with ids.

## Memory cleanup

JavaScript stops now and then to clean up memory. With a million keys that showed up as a slow app-like mix for `heads`: one cleanup of 118 ms, spread over 100,000 operations. A library can't start or prevent a cleanup. It can only leave less to look through.

Full cleanup with a million documents in memory, in ms, two runs:

| Tree with ids | Cleanup |
|---|---:|
| none, only the documents | 46 to 52 |
| `avl`: NeDB today | 187 to 192 |
| `sorted-btree` | 60 to 66 |
| `plain` | 56 to 60 |
| `heads` | 56 to 58 |
| `flat` | 47 to 49 |

So the documents are most of it, and a tree with many keys per node hardly adds anything. With number keys the differences between our versions were too small to tell apart.

## What didn't help

- **Sending 1,024 keys per WebAssembly call.** Only about 10% faster. The crossing costs just 7 ns. Copying an id costs 50 of the 281 ns, and the rest is the search itself.
- **Branch-free search in JavaScript.** Within the noise, for better and worse.
- **A separate copy of the code for each type of key** (`copies`). Helps mixed keys, but `heads` does better without that trick.
- **Key starts when keys share long beginnings** (`path`, like `customers/eu-west/000123/orders/…`). At 100,000 keys `heads` and `flat` do no better than `plain`. At a million they do.
- **Sorting only when needed** (`lazy`). Great until you mix reading and writing: 75,000 ns per operation at 100,000 ids, against 500 for the trees.

Two attempts to fix those long shared beginnings in `heads`, both removed again:

- **Skipping what the keys in a leaf share right now**, instead of what its separators share. Lookups stayed the same and inserts got about 20% slower. The ties are higher up in the tree, not in the leaves.
- **A second number with the next six characters**, only used on a tie. That was slower for everything, also for ids: lookups about 25% for long keys and 40% for ids. It takes 20 bytes more per key too.

## Limits

- One cloud machine, one version of Node, one processor type. Browsers and React Native were not measured.
- This measures the tree alone. Inside NeDB it is only part of the work, so the gain there is smaller.
- `NaN` as a key gets its own place, before the numbers. NeDB's comparison calls it equal to every number.
- Nodes are removed when empty, but never merged. After many deletes a tree takes more memory than it needs.
- WebAssembly needs at least 64 kB per tree, which is a lot for an index with 100 keys.

## What is where

- `trees/`: the trees. `index.js` lists them all
- `native/`: the C version, for WebAssembly and Node
- `index.js`: what you use. `test-api.js` tests it
- `compare.js`: NeDB's order of keys, which all trees follow
- `check.js`: compares every answer of every tree with a plain sorted array
- `bench/`: the benchmark. `measured/`: its results

## Try it

```bash
npm install
npm run build   # needs clang, wasm-ld and gcc
npm test        # random work on every tree, all answers compared with a sorted array
npm run bench   # slow, run it with nothing else going on. Smaller: -- --trees plain,heads --kinds id --sizes 100000
```

With a million keys, leave `lazy` out: we stopped it after several minutes on one test.
