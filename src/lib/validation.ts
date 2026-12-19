/** Guard loop bounds without changing how each helper handles fractional counts. */
export function checkCount(n: number, name = "n", minimum = 0): void {
  if (!Number.isFinite(n) || n > Number.MAX_SAFE_INTEGER || n < minimum) {
    throw new RangeError(
      `${name} must be a finite count of at least ${minimum}, got ${n}`
    )
  }
}

/** Shape sampling rounds detail down and treats negative finite values as zero. */
export function pathDetail(detail: number): number {
  if (!Number.isFinite(detail)) throw new RangeError("Detail must be finite")
  const count = Math.max(0, Math.floor(detail))
  checkCount(count, "detail")
  return count
}

export function checkPositive(value: number, name: string): void {
  if (!Number.isFinite(value) || value <= 0) {
    throw new RangeError(`${name} must be finite and positive`)
  }
}

export function weightTotal(weights: number[]): number {
  let total = 0
  for (const weight of weights) {
    if (!Number.isFinite(weight) || weight < 0) {
      throw new RangeError("Weights must be finite and non-negative")
    }
    total += weight
  }
  if (!Number.isFinite(total) || total === 0) {
    throw new RangeError("Must be positive total with a finite sum")
  }
  return total
}

export function checkSubdivision(m: number, n: number, length: number): void {
  if (
    !Number.isInteger(m) ||
    !Number.isInteger(n) ||
    m < 0 ||
    m >= n ||
    n >= length
  ) {
    throw new RangeError(
      `Subdivision requires integer indices 0 <= m < n < ${length}`
    )
  }
}
