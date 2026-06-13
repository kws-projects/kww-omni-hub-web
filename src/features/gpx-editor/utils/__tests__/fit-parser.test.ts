import { describe, expect, it } from 'vitest'

import { buildDevFieldNameMap } from '../fit-parser'

describe('buildDevFieldNameMap', () => {
  it('maps numeric keys to camelCase field names from fieldDescriptionMesgs', () => {
    const messages = {
      fieldDescriptionMesgs: [
        { key: 0, fieldName: 'Leg Spring Stiffness', units: 'kN/m' },
        { key: 1, fieldName: 'Form Power', units: 'Watts' },
        { key: 2, fieldName: 'Vertical Oscillation', units: 'cm' },
        { key: 3, fieldName: 'Ground Time', units: 'ms' },
        { key: 4, fieldName: 'Air Power', units: 'Watts' },
      ],
    }

    const map = buildDevFieldNameMap(messages)

    expect(map.get('0')).toBe('legSpringStiffness')
    expect(map.get('1')).toBe('formPower')
    expect(map.get('2')).toBe('verticalOscillation')
    expect(map.get('3')).toBe('groundTime')
    expect(map.get('4')).toBe('airPower')
  })

  it('handles underscore-separated field names (FIT SDK format)', () => {
    const messages = {
      fieldDescriptionMesgs: [
        { key: 0, fieldName: 'skin_temperature', units: 'C' },
        { key: 1, fieldName: 'core_data_quality', units: 'Q' },
        { key: 2, fieldName: 'heat_strain_index', units: 'a.u.' },
        { key: 3, fieldName: 'target_power', units: 'watts' },
      ],
    }

    const map = buildDevFieldNameMap(messages)

    expect(map.get('0')).toBe('skinTemperature')
    expect(map.get('1')).toBe('coreDataQuality')
    expect(map.get('2')).toBe('heatStrainIndex')
    expect(map.get('3')).toBe('targetPower')
  })

  it('handles mixed separators and special characters', () => {
    const messages = {
      fieldDescriptionMesgs: [
        { key: 0, fieldName: 'power/weight ratio', units: 'W/kg' },
        { key: 1, fieldName: 'VO2_max estimate', units: 'ml/kg/min' },
      ],
    }

    const map = buildDevFieldNameMap(messages)

    expect(map.get('0')).toBe('powerweightRatio')
    // Only first char is lowercased: "VO2 Max Estimate" → "vO2MaxEstimate"
    expect(map.get('1')).toBe('vO2MaxEstimate')
  })

  it('returns empty map when no fieldDescriptionMesgs', () => {
    const map = buildDevFieldNameMap({})
    expect(map.size).toBe(0)
  })

  it('returns empty map when fieldDescriptionMesgs is empty array', () => {
    const map = buildDevFieldNameMap({ fieldDescriptionMesgs: [] })
    expect(map.size).toBe(0)
  })

  it('skips entries without fieldName', () => {
    const messages = {
      fieldDescriptionMesgs: [
        { key: 0, fieldName: 'valid_field' },
        { key: 1 },
        { key: 2, fieldName: '' },
      ],
    }

    const map = buildDevFieldNameMap(messages)

    expect(map.size).toBe(1)
    expect(map.get('0')).toBe('validField')
  })

  it('uses fallback name when field name produces empty string after cleaning', () => {
    const messages = {
      fieldDescriptionMesgs: [{ key: 5, fieldName: '___' }],
    }

    const map = buildDevFieldNameMap(messages)

    expect(map.get('5')).toBe('devField5')
  })
})
