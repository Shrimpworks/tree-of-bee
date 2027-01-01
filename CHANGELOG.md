# Changelog

Until 1.0.0, a new version can change how something is used. If so, it says that here.

## 0.2.0

- **New:** `compare`, your own order for all keys, and `compareObjects`, your own order for arrays and objects only. Nothing else changes.

## 0.1.3

- **Fixed:** `NaN` or an invalid date inside an array or object was equal to every other number or date there. So `[NaN]` and `[5]` were the same key, and setting one replaced the value of the other.

## 0.1.2

The same code as 0.1.1. Now tested in Chromium, Firefox and WebKit with every change, and the README has speed measurements for them.

## 0.1.1

The same code as 0.1.0. The first version that GitHub publishes by itself, so npm shows which commit it was built from.

## 0.1.0

The first version.

- A `Map` that keeps its keys sorted: `get`, `set`, `has`, `delete`, `clear`, `size`, `forEach`, `keys`, `values`, `entries` and looping over it
- `range`, `first` and `last`, with `gt`, `gte`, `lt`, `lte`, `reverse` and `limit`
- `insert`, which only adds a key if it is new
- Three kinds of tree inside. It changes to another one by itself when there are a lot of keys, or you choose
- TypeScript types
