/**
 * Apply moving average smoothing to a numeric array.
 */
export function movingAverage(data: number[], windowSize: number): number[] {
  if (windowSize <= 1) return data
  const half = Math.floor(windowSize / 2)
  const result: number[] = []

  for (let i = 0; i < data.length; i++) {
    const start = Math.max(0, i - half)
    const end = Math.min(data.length - 1, i + half)
    let sum = 0
    let count = 0
    for (let j = start; j <= end; j++) {
      if (data[j] !== undefined) {
        sum += data[j]
        count++
      }
    }
    result.push(count > 0 ? sum / count : 0)
  }

  return result
}
