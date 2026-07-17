import { describe, expect, it } from 'vitest'

import { cn } from '../utils'

describe('cn', () => {
  it('merges class names', () => {
    expect(cn('px-2', 'py-1')).toBe('px-2 py-1')
  })

  it('resolves conflicting Tailwind classes', () => {
    expect(cn('px-2', 'px-4')).toBe('px-4')
  })

  it('handles conditional values', () => {
    expect(cn('base', false, undefined, null, 'visible')).toBe('base visible')
  })

  it('merges object and array inputs', () => {
    expect(cn(['a', 'b'], { c: true, d: false })).toBe('a b c')
  })
})
