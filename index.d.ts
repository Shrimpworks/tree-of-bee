export type Version = 'auto' | 'simple' | 'fast' | 'big'

export interface Options<K = any> {
  /** `auto` (the default) changes version by itself while the tree grows */
  version?: Version
  /** Your own order for strings: negative, zero or positive. Strings then always use `simple` */
  compareStrings?: (a: string, b: string) => number
  /** Your own order for arrays and objects: negative, zero or positive. Numbers and strings stay as fast as they are */
  compareObjects?: (a: any, b: any) => number
  /** Your own order for all keys: negative, zero or positive. Slower, because then nothing can be assumed about keys */
  compare?: (a: K, b: K) => number
}

/** Which part of the tree, and in which direction. Leave out a side to have no limit there */
export interface Range<K> {
  /** Above this key */
  gt?: K
  /** From this key on */
  gte?: K
  /** Below this key */
  lt?: K
  /** Up to and including this key */
  lte?: K
  /** Start at the highest key and go down */
  reverse?: boolean
  /** At most this many */
  limit?: number
}

/**
 * A Map that keeps its keys sorted, and can give you everything between two keys.
 *
 * Keys of different types can be mixed. The order is:
 * undefined, null, numbers, strings, booleans, dates, arrays, objects.
 * Dates, arrays and objects are compared by what is in them, not by being the same object.
 */
export class TreeOfBee<K = any, V = any> implements Iterable<[K, V]> {
  /** From [key, value] pairs in any order, like Map. Fastest if they are sorted already */
  constructor (pairs?: Iterable<readonly [K, V]> | null, options?: Options<K>)

  /** The number of keys */
  readonly size: number

  /** The value for a key. If it isn't there: `otherwise`, or undefined */
  get (key: K): V | undefined
  get<T> (key: K, otherwise: T): V | T
  has (key: K): boolean
  /** Adds a key, or replaces its value */
  set (key: K, value: V): this
  /** Adds a key only if it is new. Returns false, and changes nothing, if it is already there */
  insert (key: K, value: V): boolean
  /** Returns whether the key was there */
  delete (key: K): boolean
  clear (): void

  /** The lowest key and its value */
  first (): [K, V] | undefined
  /** The highest key and its value */
  last (): [K, V] | undefined

  /** All [key, value] pairs in the range at once, in an array */
  range (range?: Range<K>): Array<[K, V]>

  /** One pair at a time. You can change the tree while you loop */
  entries (range?: Range<K>): IterableIterator<[K, V]>
  keys (range?: Range<K>): IterableIterator<K>
  values (range?: Range<K>): IterableIterator<V>
  [Symbol.iterator] (): IterableIterator<[K, V]>
  forEach (fn: (value: V, key: K, tree: this) => void, thisArg?: any): void

  readonly [Symbol.toStringTag]: string
}
