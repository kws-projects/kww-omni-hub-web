/**
 * LTTB (Largest-Triangle-Three-Buckets) downsampling algorithm.
 * Reduces data points while preserving visual shape.
 */
export function lttbDownsample<T>(
  data: T[],
  threshold: number,
  getX: (item: T) => number,
  getY: (item: T) => number
): T[] {
  if (threshold >= data.length || threshold <= 2) return data
  if (data.length <= 2) return data

  const sampled: T[] = [data[0]]
  const bucketSize = (data.length - 2) / (threshold - 2)

  let prevIndex = 0

  for (let i = 0; i < threshold - 2; i++) {
    const avgRangeStart = Math.floor((i + 1) * bucketSize) + 1
    const avgRangeEnd = Math.min(
      Math.floor((i + 2) * bucketSize) + 1,
      data.length
    )

    let avgX = 0
    let avgY = 0
    const avgRangeLength = avgRangeEnd - avgRangeStart

    for (let j = avgRangeStart; j < avgRangeEnd; j++) {
      avgX += getX(data[j])
      avgY += getY(data[j])
    }
    avgX /= avgRangeLength
    avgY /= avgRangeLength

    const rangeStart = Math.floor(i * bucketSize) + 1
    const rangeEnd = Math.floor((i + 1) * bucketSize) + 1

    const pointAX = getX(data[prevIndex])
    const pointAY = getY(data[prevIndex])

    let maxArea = -1
    let maxAreaIndex = rangeStart

    for (let j = rangeStart; j < rangeEnd; j++) {
      const area = Math.abs(
        (pointAX - avgX) * (getY(data[j]) - pointAY) -
          (pointAX - getX(data[j])) * (avgY - pointAY)
      )
      if (area > maxArea) {
        maxArea = area
        maxAreaIndex = j
      }
    }

    sampled.push(data[maxAreaIndex])
    prevIndex = maxAreaIndex
  }

  sampled.push(data[data.length - 1])
  return sampled
}
