import { seededRandom } from '#timetable/random'

/**
 * Deterministic randomness for the staging data (RS-31): one generator
 * per step, each from the run's seed and the step's name, so a change
 * in one step never shifts what another step makes.
 */
export class Dice {
  readonly #next: () => number

  constructor(seed: number, stream: string) {
    let mixed = seed >>> 0
    for (let index = 0; index < stream.length; index++) {
      mixed = Math.imul(mixed ^ stream.charCodeAt(index), 0x01000193) >>> 0
    }
    this.#next = seededRandom(mixed)
  }

  /** 0 ≤ value < 1. */
  float() {
    return this.#next()
  }

  /** An integer from `min` to `max`, both included. */
  int(min: number, max: number) {
    return min + Math.floor(this.#next() * (max - min + 1))
  }

  chance(probability: number) {
    return this.#next() < probability
  }

  pick<T>(items: readonly T[]): T {
    return items[Math.floor(this.#next() * items.length)]
  }

  /** `count` different items (all of them when there are fewer). */
  sample<T>(items: readonly T[], count: number): T[] {
    const copy = [...items]
    for (let index = copy.length - 1; index > 0; index--) {
      const other = Math.floor(this.#next() * (index + 1))
      ;[copy[index], copy[other]] = [copy[other], copy[index]]
    }
    return copy.slice(0, Math.max(0, count))
  }

  /** An item picked by weight: `[[item, weight], …]`. */
  weighted<T>(entries: readonly (readonly [T, number])[]): T {
    const total = entries.reduce((sum, [, weight]) => sum + weight, 0)
    let roll = this.#next() * total
    for (const [item, weight] of entries) {
      roll -= weight
      if (roll < 0) return item
    }
    return entries[entries.length - 1][0]
  }

  /** `count` digits as text. */
  digits(count: number) {
    let text = ''
    for (let index = 0; index < count; index++) text += String(this.int(0, 9))
    return text
  }
}
