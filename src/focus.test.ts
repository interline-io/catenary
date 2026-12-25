import { describe, it, expect } from 'vitest'
import axe from 'axe-core'
import { compile, compileString, Logger } from 'sass'

// axe-core's own contrast math, which its types leave out.
const { Color, getContrast } = (axe.commons as any).color

// The value Bulma gives a custom property in one theme, following var() references.
function bulmaValue (css: string, theme: string, name: string): string {
  const values = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
    .filter(([, selector]) => selector!.split(',').some(s => [':root', `.theme-${theme}`].includes(s.trim())))
    .flatMap(([, , body]) => [...body!.matchAll(/(--[\w-]+):\s*([^;]+)/g)])
    .filter(([, property]) => property === name)
    .map(([, , value]) => value)
  const value = values.pop()
  expect(value, `${name} in Bulma's ${theme} theme`).toBeDefined()
  return value!.replace(/var\((--[\w-]+)\)/g, (_, reference) => bulmaValue(css, theme, reference))
}

describe('focus color', () => {
  const focusCss = compile('src/focus.scss').css
  const lightness = focusCss.match(/--bulma-focus-l:\s*var\((--[\w-]+)\)/)![1]!

  // Used raw, the pale color fades into a light page and the dark one into a dark page.
  for (const link of ['#f7ae56', '#234d8c']) {
    const css = compileString(`@use "bulma/sass/utilities" with ($link: ${link}); @use "bulma/sass/themes";`, {
      loadPaths: ['node_modules'],
      logger: Logger.silent
    }).css

    for (const theme of ['light', 'dark']) {
      it(`stands out from the ${theme} page when the link color is ${link}`, () => {
        const color = (h: string, s: string, l: string) => {
          const parsed = new Color()
          parsed.parseString(`hsl(${[h, s, l].map(name => bulmaValue(css, theme, name)).join(', ')})`)
          return parsed
        }
        const ring = color('--bulma-focus-h', '--bulma-focus-s', lightness)
        const page = color('--bulma-scheme-h', '--bulma-scheme-s', '--bulma-scheme-main-l')
        expect(getContrast(page, ring)).toBeGreaterThanOrEqual(3)
      })
    }
  }
})
