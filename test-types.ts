// Only checked by TypeScript, never run
import { TreeOfBee } from 'tree-of-bee'

declare function use (...all: unknown[]): void

const bees = new TreeOfBee<string, { job: string }>(null, { version: 'big' })
const same: TreeOfBee<string, { job: string }> = bees.set('maya', { job: 'scout' })
const job: string | undefined = bees.get('maya')?.job
const other: { job: string } | 0 = bees.get('x', 0)
const isNew: boolean = bees.insert('willy', { job: 'napping' })

const scores = new TreeOfBee([[90, 'maya'], [75, 'flip']])
const pairs: Array<[number, string]> = scores.range({ gt: 50, reverse: true, limit: 2 })
const top: [number, string] | undefined = scores.last()
for (const [key, value] of scores) { const k: number = key; const v: string = value; use(k, v) }
for (const key of scores.keys({ gte: 80 })) { const k: number = key; use(k) }
scores.forEach((value, key, tree) => { const v: string = value; const k: number = key; use(v, k, tree.size) })
const fromMap = new TreeOfBee(new Map([[new Date(), 1]]))
const people = new TreeOfBee<{ name: string }, number>(null, { compare: (a, b) => a.name.length - b.name.length })
people.set({ name: 'maya' }, 1)
const any = new TreeOfBee(); any.set(1, 'a').set('b', 2)

// @ts-expect-error this version doesn't exist
new TreeOfBee(null, { version: 'huge' })
// @ts-expect-error wrong type of key
bees.set(1, { job: 'scout' })
// @ts-expect-error wrong type of bound
scores.range({ gt: 'a' })
use(same, job, other, isNew, pairs, top, fromMap, any)
