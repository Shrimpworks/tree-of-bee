# What others are exploring, and whether it fits JavaScript

Read in January 2027. **How well it was checked** matters here: "read" means we read the paper or source, "summary" means we only saw the abstract, search results or an article about it. Numbers are the authors' own and come from C++ or Rust, on other machines.

## Ideas inside a B+tree

| Idea | What it does | Fits JavaScript? | Checked |
|---|---|---|---|
| Heads (key starts inline) | Keeps the first bytes of each key next to each other as a number. Most comparisons never touch the key itself | **Yes, works well.** In `heads`, `flat` and the C tree | [B-Trees Are Back](https://dl.acm.org/doi/10.1145/3709664), 2025: summary |
| Prefix truncation | Skips the beginning that all keys in a node share | **Yes.** In the same trees. No gain for long shared beginnings at 100,000 keys, some at a million | same |
| Hints, fingerprints, dense leaves | The paper's other three ideas. It calls prefix truncation, heads and hints generally useful | Hints: yes, not tried. Fingerprints: a `Map` does that job better in JavaScript | same |
| Counting with SIMD | Compares many keys at once and counts the smaller ones, so the processor has nothing to guess | Only in WebAssembly. Helped numbers (lookup 277 to 190 ns), not ids | [bbtree](https://github.com/XiangpengHao/bbtree): read |
| Gaps in nodes | Empty places between keys, filled with copies, so inserts move less | Yes in theory, but moving 32 numbers is cheap. Not tried | [BS-tree](https://arxiv.org/html/2505.01180v2): read |
| Feature bytes | Compares a few bytes of all keys in an inner node at once | Only in WebAssembly | [FB+-tree](https://arxiv.org/html/2503.23397v1): abstract read, rest summary |
| Big, partly sorted leaves | Inserts go in unsorted and are sorted later. Longer ranges get faster | Yes, not tried | [BP-tree](https://www.vldb.org/pvldb/vol16/p2976-xu.pdf): summary |

Some numbers:

- **BS-tree**: typically 1.5 to 2 times the throughput of the best competitor. 16 keys of 64 bits per node. No strings yet.
- **FB+-tree**: 2.3 to 3.7 times faster than common B+trees, with 96 threads. So that says little about one JavaScript thread.
- **bbtree**: 1.7 to 4.1 times faster lookups than Rust's own `BTreeMap`, with 16 to 32 keys per node.
- **BP-tree**: short ranges about equal (0.95 times), long ranges about 1.3 times faster.

## Other structures

| Structure | Idea | Fits JavaScript? | Checked |
|---|---|---|---|
| [ART](https://db.in.tum.de/~leis/papers/ART.pdf) | A tree that walks through a key byte by byte, with four sizes of node. About as fast as a hash table, and still sorted | Needs keys as bytes, so best in WebAssembly. Not tried, **the most promising one left** | summary |
| [HOT](https://15721.courses.cs.cmu.edu/spring2019/papers/08-oltpindexes2/p521-binna.pdf) | Like ART, but looks at as many bits per step as useful. Small and shallow | Relies on special processor instructions, and is complicated. Later, if ART works out | summary |
| [Learned indexes](https://www.vldb.org/pvldb/vol15/p3004-wongkham.pdf) | A small formula predicts where a key sits | **Poor fit**, see below | read |
| Static layouts (Eytzinger, S-tree) | Very fast order of keys in memory, but can't insert | Only for a list that never changes | summary |

Learned indexes won in over 80% of the tests with one thread, mostly when reading. But they depend on how regular the data is, save at most 3.2 times the memory, and all use more than HOT. The authors still recommend older trees for many writes, irregular data and keys of different lengths. Ids are random text, so that is our situation.

## Mixed types as bytes

[FoundationDB](https://github.com/apple/foundationdb/blob/main/design/tuple.md) writes every type as bytes that sort correctly: one byte for the type, then the value. Decimals get their sign bit flipped (all bits if negative). Strings end with a zero byte, and zeros inside are escaped. Useful if we build ART. Our trees don't need it: each type of key has a tree of its own.

## WebAssembly and native code

- **A call is cheap.** An empty call took 7 ns here. V8 puts the code around the call [straight into hot JavaScript](https://github.com/v8/v8/blob/main/docs/wasm/architecture.md), and behind a flag even the WebAssembly function itself.
- **Text is the cost.** Copying a 16-character id takes about 50 ns. The [string functions for WebAssembly](https://github.com/WebAssembly/js-string-builtins) avoid that copy. Not tried.
- **React Native** is [starting to support WebAssembly](https://www.callstack.com/newsletters/react-native-evals-expo-sdk-55-and-webassembly-in-hermes) (summary only). We found no speed measurements.
- **Native modules** don't work in browsers, and need a build for every system.

First versions with support, from MDN's compatibility data:

| Feature | Chrome | Firefox | Safari |
|---|---:|---:|---:|
| SIMD | 91 | 89 | 16.4 |
| Garbage-collected objects | 119 | 120 | 18.2 |
| String functions | 130 | 134 | 26.2 |

## In JavaScript

- [`sorted-btree`](https://github.com/qwertie/btree-typescript) is the one to beat. It packs many keys into an array per node, moves keys to a neighbour before splitting, and can copy a tree quickly by sharing nodes. Ours can't do that last one.
- We found no published JavaScript tree that keeps key starts as numbers. That doesn't prove there is none.

## Couldn't open from here

The full text of "B-Trees Are Back", MDN, and the V8 blog. The reports and blog posts about those ideas agree with what we measured, but the full paper is worth reading.
