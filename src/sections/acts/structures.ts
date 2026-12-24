/**
 * The data structures behind Act IV. They are not decoration: the page asks them for its answers.
 * Kept free of React, so each one can be read and tested on its own.
 */

/** Breadth-first search: how many steps every node is from the start. Unreached nodes are absent. */
export function distancesFrom(start: string, links: readonly (readonly [string, string])[]) {
  const near = new Map<string, string[]>();
  for (const [a, b] of links) {
    near.set(a, [...(near.get(a) ?? []), b]);
    near.set(b, [...(near.get(b) ?? []), a]);
  }
  const steps = new Map([[start, 0]]);
  const queue = [start];
  for (let head = 0; head < queue.length; head++) {
    const node = queue[head] ?? start;
    for (const next of near.get(node) ?? []) {
      if (steps.has(next)) continue;
      steps.set(next, (steps.get(node) ?? 0) + 1);
      queue.push(next);
    }
  }
  return steps;
}

export interface Weighted {
  name: string;
  weight: number;
}
/** Ties go to the alphabet, so the order is always the same. */
const above = (a: Weighted, b: Weighted) =>
  a.weight > b.weight || (a.weight === b.weight && a.name < b.name);

/** Moves the item at i down until neither child is above it. Changes the array it is given. */
function siftDown(heap: Weighted[], i: number) {
  for (;;) {
    let top = i;
    for (const child of [2 * i + 1, 2 * i + 2]) {
      const a = heap[child];
      const b = heap[top];
      if (a && b && above(a, b)) top = child;
    }
    const from = heap[i];
    const to = heap[top];
    if (top === i || !from || !to) return;
    heap[i] = to;
    heap[top] = from;
    i = top;
  }
}

/** A max-heap in an array: the children of i live at 2i + 1 and 2i + 2. Built bottom-up, in O(n). */
export function heapify(items: readonly Weighted[]) {
  const heap = [...items];
  for (let i = Math.floor(heap.length / 2) - 1; i >= 0; i--) siftDown(heap, i);
  return heap;
}

/** Takes the largest out: the last item goes to the top and sinks to its place, in O(log n). */
export function extractMax(heap: readonly Weighted[]): { max?: Weighted; rest: Weighted[] } {
  const rest = [...heap];
  const last = rest.pop();
  const [max] = heap;
  if (last && rest.length) {
    rest[0] = last;
    siftDown(rest, 0);
  }
  return { max, rest };
}

export interface TrieNode {
  next: Map<string, TrieNode>;
  /** The word that ends here. */
  word?: string;
}

/** A tree of letters: words with the same beginning share the same path. */
export function buildTrie(words: readonly string[]) {
  const root: TrieNode = { next: new Map() };
  for (const word of words) {
    let node = root;
    for (const letter of word.toLowerCase()) {
      let child = node.next.get(letter);
      if (!child) {
        child = { next: new Map() };
        node.next.set(letter, child);
      }
      node = child;
    }
    node.word = word;
  }
  return root;
}

/** Follows the letters down; undefined when the path ends before the prefix does. */
export function descend(root: TrieNode, prefix: string) {
  let node: TrieNode | undefined = root;
  for (const letter of prefix.toLowerCase()) node = node?.next.get(letter);
  return node;
}

export function wordsUnder(node: TrieNode): string[] {
  return [...(node.word ? [node.word] : []), ...[...node.next.values()].flatMap(wordsUnder)];
}

/** The same hash as Java's String.hashCode: h = 31h + c, in 32 bits. */
export function hashCode(key: string) {
  let h = 0;
  for (let i = 0; i < key.length; i++) h = (Math.imul(31, h) + key.charCodeAt(i)) | 0;
  return h;
}

/** A prime number of buckets spreads the keys better. */
export const BUCKETS = 17;
export const bucketOf = (key: string) => ((hashCode(key) % BUCKETS) + BUCKETS) % BUCKETS;

/** A hash table with chaining: keys that land in the same bucket queue up behind each other. */
export function buildTable(keys: readonly string[]) {
  const buckets = Array.from({ length: BUCKETS }, (): string[] => []);
  for (const key of keys) buckets[bucketOf(key)]?.push(key);
  return buckets;
}
