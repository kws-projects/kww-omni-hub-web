import { describe, expect, it } from 'vitest'

import {
  convertDistance,
  convertElevation,
  convertSpeed,
  convertTemperature,
} from '../units'

describe('convertDistance', () => {
  it('uses meters for short metric distances', () => {
    expect(convertDistance(500, 'metric')).toEqual({ value: 500, unit: 'm' })
  })

  it('uses kilometers for metric distances >= 1000m', () => {
    expect(convertDistance(2500, 'metric')).toEqual({ value: 2.5, unit: 'km' })
  })

  it('uses feet for short imperial distances', () => {
    const result = convertDistance(10, 'imperial')
    expect(result.unit).toBe('ft')
    expect(result.value).toBeCloseTo(32.8084, 4)
  })

  it('uses miles for imperial distances >= 0.1 mi', () => {
    const result = convertDistance(1609.344, 'imperial')
    expect(result.unit).toBe('mi')
    expect(result.value).toBeCloseTo(1, 6)
  })
})

describe('convertElevation', () => {
  it('keeps meters in metric', () => {
    expect(convertElevation(120, 'metric')).toEqual({ value: 120, unit: 'm' })
  })

  it('converts to feet in imperial', () => {
    const result = convertElevation(100, 'imperial')
    expect(result.unit).toBe('ft')
    expect(result.value).toBeCloseTo(328.084, 3)
  })
})

describe('convertSpeed', () => {
  it('converts m/s to km/h in metric', () => {
    expect(convertSpeed(10, 'metric')).toEqual({ value: 36, unit: 'km/h' })
  })

  it('converts m/s to mph in imperial', () => {
    const result = convertSpeed(10, 'imperial')
    expect(result.unit).toBe('mph')
    expect(result.value).toBeCloseTo(22.3694, 4)
  })
})

describe('convertTemperature', () => {
  it('keeps Celsius in metric', () => {
    expect(convertTemperature(20, 'metric')).toEqual({
      value: 20,
      unit: '°C',
    })
  })

  it('converts to Fahrenheit in imperial', () => {
    expect(convertTemperature(0, 'imperial')).toEqual({
      value: 32,
      unit: '°F',
    })
    expect(convertTemperature(100, 'imperial')).toEqual({
      value: 212,
      unit: '°F',
    })
  })
})
