import type { UnitSystem } from '../types/editor'

export interface UnitConversion {
  value: number
  unit: string
}

export function convertDistance(
  meters: number,
  system: UnitSystem
): UnitConversion {
  if (system === 'imperial') {
    const miles = meters / 1609.344
    return miles >= 0.1
      ? { value: miles, unit: 'mi' }
      : { value: meters * 3.28084, unit: 'ft' }
  }
  return meters >= 1000
    ? { value: meters / 1000, unit: 'km' }
    : { value: meters, unit: 'm' }
}

export function convertElevation(
  meters: number,
  system: UnitSystem
): UnitConversion {
  if (system === 'imperial') {
    return { value: meters * 3.28084, unit: 'ft' }
  }
  return { value: meters, unit: 'm' }
}

export function convertSpeed(
  metersPerSecond: number,
  system: UnitSystem
): UnitConversion {
  if (system === 'imperial') {
    return { value: metersPerSecond * 2.23694, unit: 'mph' }
  }
  return { value: metersPerSecond * 3.6, unit: 'km/h' }
}

export function convertTemperature(
  celsius: number,
  system: UnitSystem
): UnitConversion {
  if (system === 'imperial') {
    return { value: (celsius * 9) / 5 + 32, unit: '°F' }
  }
  return { value: celsius, unit: '°C' }
}

export function formatValue(value: number, decimals = 1): string {
  return value.toFixed(decimals)
}
