import { describe, it, expect } from 'vitest'
import { sanitizeUrl } from './sanitize'

describe('sanitizeUrl', () => {
  it.each([
    'https://example.com/feeds/subway%2Fgtfs-ace',
    'https://example.com/?next=https%3A%2F%2Fexample.org%2F%3Fa%3D1%26b%3D2',
    'https://example.com/100%',
    '/files/a%23b.csv',
    'mailto:info@example.com?subject=Rates%20%26%20plans'
  ])('returns %s as written', (url) => {
    expect(sanitizeUrl(url)).toBe(url)
  })

  it('trims the space around a URL', () => {
    expect(sanitizeUrl(' https://example.com/a%20b\n')).toBe('https://example.com/a%20b')
  })

  it.each([
    'javascript:alert(1)',
    'JaVaScRiPt:alert(1)',
    ' java\nscript:alert(1)',
    'javascript%3Aalert(1)',
    '&#106;avascript:alert(1)',
    'data:text/html,hi',
    'vbscript:msgbox(1)'
  ])('blocks %j', (url) => {
    expect(sanitizeUrl(url)).toBe('about:blank')
  })
})
