export type Version = 'auto' | 'simple' | 'fast' | 'big'

export interface Options {
  /** `auto` (the default) changes version by itself while the tree grows */
  version?: Version
  /** Your own order for strings: negative, zero or positive. Strings then always use `simple` */
  compareStrings?: (a: string, b: string) => number
}

/** Where a range starts and ends. Leave out a side to start at the beginning or go on to the end */
export interface Bounds<K> {
  $gt?: K
  $gte?: K
  $lt?: K
  $lte?: K
}

/**
 * A sorted tree with one value per key. Keys of different types can be mixed. The order is:
 * undefined, null, numbers, strings, booleans, dates, arrays, objects.
 */
export class TreeOfBee<K = unknown, V = unknown> {
  constructor (options?: Options)
  /** A tree from [key, value] pairs in any order. Throws if a key appears twice */
  static from<K, V> (pairs: Iterable<readonly [K, V]>, options?: Options): TreeOfBee<K, V>
  /** The number of keys */
  readonly size: number
  /** The value for a key, or undefined */
  get (key: K): V | undefined
  /** Adds a key. Returns false, and changes nothing, if it is already there */
  insert (key: K, value: V): boolean
  /** Removes a key. Returns false if it wasn't there */
  delete (key: K): boolean
  /** The values between the bounds, in order of their keys */
  range (bounds: Bounds<K>): V[]
  /** Calls the function with every value, in order of their keys */
  forEach (fn: (value: V) => void): void
  /** Removes everything */
  clear (): void
}
