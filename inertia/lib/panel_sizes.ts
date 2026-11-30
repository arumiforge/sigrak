/**
 * Panel sizes of the resizable panes (components/ui/resizable.tsx), in
 * percent. A plain function, so the unit tests load it in Node.
 */

/**
 * Moves the boundary after panel `handle` by `delta` percent, keeping
 * both neighbours at or above their minimum sizes.
 */
export function resizeSizes(
  sizes: readonly number[],
  minSizes: readonly number[],
  handle: number,
  delta: number
): number[] {
  const next = [...sizes]
  const before = handle
  const after = handle + 1
  if (after >= next.length) return next
  const total = next[before] + next[after]
  const minBefore = minSizes[before] ?? 0
  const minAfter = minSizes[after] ?? 0
  const size = Math.min(Math.max(next[before] + delta, minBefore), total - minAfter)
  next[before] = Math.round(size * 100) / 100
  next[after] = Math.round((total - size) * 100) / 100
  return next
}
