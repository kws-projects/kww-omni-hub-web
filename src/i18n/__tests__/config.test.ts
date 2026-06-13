import { describe, expect, it } from 'vitest'

import { supportedLanguages } from '../config'
import en from '../locales/en/common.json'
import ja from '../locales/ja/common.json'
import zhTW from '../locales/zh-TW/common.json'

function getKeys(obj: Record<string, unknown>, prefix = ''): string[] {
  const keys: string[] = []
  for (const [key, value] of Object.entries(obj)) {
    const path = prefix ? `${prefix}.${key}` : key
    if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
      keys.push(...getKeys(value as Record<string, unknown>, path))
    } else {
      keys.push(path)
    }
  }
  return keys.sort()
}

describe('i18n config', () => {
  it('has all supported languages defined', () => {
    expect(supportedLanguages).toHaveLength(3)

    const codes = supportedLanguages.map(l => l.code)
    expect(codes).toContain('en')
    expect(codes).toContain('zh-TW')
    expect(codes).toContain('ja')
  })

  it('each language has a non-empty label', () => {
    for (const lang of supportedLanguages) {
      expect(lang.label.length).toBeGreaterThan(0)
    }
  })
})

describe('translation completeness', () => {
  const enKeys = getKeys(en)
  const zhKeys = getKeys(zhTW)
  const jaKeys = getKeys(ja)

  it('English has all expected top-level sections', () => {
    const sections = Object.keys(en)
    expect(sections).toContain('app')
    expect(sections).toContain('nav')
    expect(sections).toContain('home')
    expect(sections).toContain('gpxEditor')
    expect(sections).toContain('commands')
    expect(sections).toContain('commandPalette')
    expect(sections).toContain('common')
    expect(sections).toContain('notFound')
  })

  it('zh-TW has all keys that English has', () => {
    const missingInZh = enKeys.filter(k => !zhKeys.includes(k))
    expect(missingInZh).toEqual([])
  })

  it('Japanese has all keys that English has', () => {
    const missingInJa = enKeys.filter(k => !jaKeys.includes(k))
    expect(missingInJa).toEqual([])
  })

  it('zh-TW does not have extra keys beyond English', () => {
    const extraInZh = zhKeys.filter(k => !enKeys.includes(k))
    expect(extraInZh).toEqual([])
  })

  it('Japanese does not have extra keys beyond English', () => {
    const extraInJa = jaKeys.filter(k => !enKeys.includes(k))
    expect(extraInJa).toEqual([])
  })

  it('no translation values are empty strings', () => {
    const allLocales = { en, 'zh-TW': zhTW, ja }
    for (const [locale, translations] of Object.entries(allLocales)) {
      const keys = getKeys(translations)
      for (const key of keys) {
        const value = key
          .split('.')
          .reduce<unknown>(
            (obj, k) => (obj as Record<string, unknown>)?.[k],
            translations
          )
        expect(value, `${locale}.${key} should not be empty`).not.toBe('')
      }
    }
  })
})
