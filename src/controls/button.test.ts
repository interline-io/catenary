import { describe, it, expect } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { createMemoryHistory, createRouter } from 'vue-router'
import CatButton from './button.vue'
import { LinkRoutesKey } from './types'
import {
  mountComponent,
  variantProps,
  sizeProps,
  testBulmaClasses,
  testSlotContent,
  testDisabledState
} from '../testutil/component-helpers'

describe('CatButton', () => {
  it('renders default button', () => {
    const wrapper = mountComponent(CatButton, {
      slots: {
        default: 'Click me'
      }
    })

    expect(wrapper.html()).toContain('Click me')
    expect(wrapper.find('button').exists()).toBe(true)
    testBulmaClasses(wrapper.find('button'), ['button'])
  })

  it('renders all variants', () => {
    variantProps().forEach((variant) => {
      const wrapper = mountComponent(CatButton, {
        props: { variant },
        slots: { default: 'Button' }
      })

      testBulmaClasses(wrapper.find('button'), ['button', `is-${variant}`])
    })
  })

  it('renders all sizes', () => {
    sizeProps().forEach((size) => {
      if (size === 'normal') return // 'normal' doesn't add a class

      const wrapper = mountComponent(CatButton, {
        props: { size },
        slots: { default: 'Button' }
      })

      testBulmaClasses(wrapper.find('button'), ['button', `is-${size}`])
    })
  })

  it('renders outlined variant', () => {
    const wrapper = mountComponent(CatButton, {
      props: {
        variant: 'primary',
        outlined: true
      },
      slots: { default: 'Button' }
    })

    testBulmaClasses(wrapper.find('button'), ['button', 'is-primary', 'is-outlined'])
  })

  it('renders rounded variant', () => {
    const wrapper = mountComponent(CatButton, {
      props: { rounded: true },
      slots: { default: 'Button' }
    })

    testBulmaClasses(wrapper.find('button'), ['button', 'is-rounded'])
  })

  it('renders loading state', () => {
    const wrapper = mountComponent(CatButton, {
      props: { loading: true },
      slots: { default: 'Button' }
    })

    testBulmaClasses(wrapper.find('button'), ['button', 'is-loading'])
  })

  it('exposes the loading state to assistive technology', () => {
    const wrapper = mountComponent(CatButton, {
      props: { loading: true },
      slots: { default: 'Save' }
    })

    const button = wrapper.find('button')
    expect(button.attributes('aria-busy')).toBe('true')
    expect(wrapper.find('.is-sr-only').text()).toBe('Loading')

    const notLoading = mountComponent(CatButton, { slots: { default: 'Save' } })
    expect(notLoading.find('button').attributes('aria-busy')).toBeUndefined()
    expect(notLoading.find('.is-sr-only').exists()).toBe(false)
  })

  it('keeps its icons in place while loading, so its size does not change', async () => {
    const icons = (loading: boolean, props: Record<string, unknown>) => {
      const wrapper = mountComponent(CatButton, { props: { ...props, loading } })
      return wrapper.findAll('button > *').map(child => child.find('svg').exists() ? child.html() : 'label')
    }
    for (const props of [
      { iconLeft: 'download', iconRight: 'close', label: 'Save' },
      { icon: 'magnify', ariaLabel: 'Search' },
      { label: 'Save' }
    ]) {
      expect(icons(true, props)).toEqual(icons(false, props))
    }
  })

  it('keeps focus while loading, and comes back as the same button', async () => {
    const wrapper = mount(CatButton, { attachTo: document.body, slots: { default: 'Save' } })
    const button = wrapper.get('button').element
    button.focus()

    await wrapper.setProps({ loading: true })
    expect(button.disabled).toBe(false)
    expect(button.getAttribute('aria-disabled')).toBe('true')
    expect(document.activeElement).toBe(button)

    await wrapper.setProps({ loading: false })
    expect(button.hasAttribute('aria-disabled')).toBe(false)
    expect(document.activeElement).toBe(button)
    wrapper.unmount()
  })

  it('ignores a press while loading', async () => {
    const heard: string[] = []
    const wrapper = mount({
      components: { CatButton },
      setup: () => ({ hear: (what: string) => heard.push(what) }),
      template: `
        <form @submit.prevent="hear('submit')" @click="hear('around')">
          <cat-button type="submit" loading @click="hear('click')">Save</cat-button>
        </form>`
    }, { attachTo: document.body })

    wrapper.get('button').element.click()
    expect(heard).toEqual([])
    wrapper.unmount()
  })

  it('is disabled when both disabled and loading', () => {
    const wrapper = mountComponent(CatButton, {
      props: { disabled: true, loading: true },
      slots: { default: 'Save' }
    })
    testDisabledState(wrapper, 'button')
    expect(wrapper.get('button').attributes('aria-disabled')).toBeUndefined()
  })

  it('handles disabled state', () => {
    const wrapper = mountComponent(CatButton, {
      props: { disabled: true },
      slots: { default: 'Button' }
    })

    testDisabledState(wrapper, 'button')
  })

  it('emits click event', async () => {
    const wrapper = mountComponent(CatButton, {
      slots: { default: 'Button' }
    })

    await wrapper.find('button').trigger('click')
    expect(wrapper.emitted('click')).toBeTruthy()
  })

  it('renders slot content', () => {
    const wrapper = mountComponent(CatButton, {
      slots: {
        default: '<span>Custom Content</span>'
      }
    })

    testSlotContent(wrapper, 'Custom Content')
  })

  it('does not emit click when disabled', async () => {
    const wrapper = mountComponent(CatButton, {
      props: { disabled: true },
      slots: { default: 'Button' }
    })

    await wrapper.find('button').trigger('click')
    expect(wrapper.emitted('click')).toBeFalsy()
  })

  it('renders an icon-only button from the icon prop', () => {
    const wrapper = mountComponent(CatButton, {
      props: { icon: 'magnify' },
      attrs: { 'aria-label': 'Search' }
    })

    const icon = wrapper.find('button .icon svg')
    expect(icon.exists()).toBe(true)
    expect(icon.attributes('data-icon')).toBe('magnify')
    // The glyph is decorative; the accessible name comes from aria-label.
    expect(wrapper.find('button .icon').attributes('aria-hidden')).toBe('true')
    expect(wrapper.find('button').attributes('aria-label')).toBe('Search')
    // No empty text span should be rendered for an icon-only button.
    expect(wrapper.find('button > span:not(.icon)').exists()).toBe(false)
  })

  it('ignores the icon prop when a default slot is present', () => {
    const wrapper = mountComponent(CatButton, {
      props: { icon: 'magnify' },
      slots: { default: 'Search' }
    })

    expect(wrapper.text()).toContain('Search')
    expect(wrapper.find('button .icon').exists()).toBe(false)
  })

  it('binds ariaLabel and title props onto the native button', () => {
    // Declared as props (not just attribute fallthrough) so consumers with
    // strictTemplates enabled can pass them without a type error.
    const wrapper = mountComponent(CatButton, {
      props: { icon: 'close', ariaLabel: 'Remove end date', title: 'Remove end date (query a single day)' }
    })

    const button = wrapper.find('button')
    expect(button.attributes('aria-label')).toBe('Remove end date')
    expect(button.attributes('title')).toBe('Remove end date (query a single day)')
  })

  it('omits aria-label and title attributes when the props are unset', () => {
    const wrapper = mountComponent(CatButton, {
      slots: { default: 'Save' }
    })

    const button = wrapper.find('button')
    expect(button.attributes('aria-label')).toBeUndefined()
    expect(button.attributes('title')).toBeUndefined()
  })

  describe('typed ARIA state props', () => {
    // Declared as props rather than left to attribute fallthrough so consumers
    // with strictTemplates can build a toggle or a popup trigger with
    // cat-button instead of dropping to a raw <button> and losing the shared
    // focus-visible styling.
    it('binds aria-pressed / aria-expanded / aria-haspopup / aria-controls', () => {
      const wrapper = mountComponent(CatButton, {
        props: {
          ariaPressed: true,
          ariaExpanded: true,
          ariaHaspopup: 'menu' as const,
          ariaControls: 'panel-1'
        }
      })
      const button = wrapper.find('button')
      expect(button.attributes('aria-pressed')).toBe('true')
      expect(button.attributes('aria-expanded')).toBe('true')
      expect(button.attributes('aria-haspopup')).toBe('menu')
      expect(button.attributes('aria-controls')).toBe('panel-1')
    })

    // The off state of a toggle has to be announced as "not pressed", so false
    // must render rather than drop the attribute — the distinction between an
    // un-pressed toggle and a plain button.
    it('renders the false state rather than omitting the attribute', () => {
      const wrapper = mountComponent(CatButton, {
        props: { ariaPressed: false, ariaExpanded: false }
      })
      const button = wrapper.find('button')
      expect(button.attributes('aria-pressed')).toBe('false')
      expect(button.attributes('aria-expanded')).toBe('false')
    })

    it('omits them entirely when not set', () => {
      const wrapper = mountComponent(CatButton)
      const button = wrapper.find('button')
      for (const attr of ['aria-pressed', 'aria-expanded', 'aria-haspopup', 'aria-controls']) {
        expect(button.attributes(attr)).toBeUndefined()
      }
    })
  })

  it('renders native elements in an app with components named Button and A', () => {
    const global = { components: { Button: CatButton, A: CatButton } }
    expect(mount(CatButton, { global }).findAll('button')).toHaveLength(1)
    expect(mount(CatButton, { props: { href: '/export.csv' }, global }).findAll('a')).toHaveLength(1)
  })

  describe('as a link', () => {
    async function mountLinkButton (props: Record<string, unknown>) {
      const stub = { render: () => null }
      const router = createRouter({
        history: createMemoryHistory(),
        routes: [
          { path: '/', component: stub },
          { path: '/stations/:id', name: 'station', component: stub }
        ]
      })
      const wrapper = mount(CatButton, {
        props: { variant: 'primary', ...props },
        slots: { default: 'Stations' },
        global: { plugins: [router], provide: { [LinkRoutesKey as symbol]: { st: 'station' } } }
      })
      await router.push('/')
      await flushPromises()
      return { wrapper, router }
    }

    it('renders an href as a plain link', async () => {
      const { wrapper } = await mountLinkButton({ href: 'https://example.com/', target: '_blank' })
      expect(wrapper.find('button').exists()).toBe(false)
      expect(wrapper.get('a.button.is-primary').attributes()).toMatchObject({ href: 'https://example.com/', target: '_blank' })
    })

    it.each(['javascript:alert(1)', ' java\nscript:alert(1)', 'data:text/html,hi'])('does not link to %j', async (href) => {
      const { wrapper } = await mountLinkButton({ href })
      expect(wrapper.get('a.button').attributes('href')).toBe('about:blank')
    })

    it('keeps an encoded href as written', async () => {
      const href = 'https://example.com/?next=https%3A%2F%2Fexample.org%2F%3Fa%3D1%26b%3D2'
      const { wrapper } = await mountLinkButton({ href })
      expect(wrapper.get('a.button').attributes('href')).toBe(href)
    })

    it('goes to a route without reloading the page, and still emits click', async () => {
      const { wrapper, router } = await mountLinkButton({ to: { name: 'station', params: { id: '7' } } })
      const link = wrapper.get('a.button.is-primary')
      expect(link.attributes('href')).toBe('/stations/7')
      await link.trigger('click')
      await flushPromises()
      expect(router.currentRoute.value.fullPath).toBe('/stations/7')
      expect(wrapper.emitted('click')).toHaveLength(1)
    })

    it('resolves a route key through the route map', async () => {
      const { wrapper } = await mountLinkButton({ routeKey: 'st', to: { params: { id: '7' } } })
      expect(wrapper.get('a.button').attributes('href')).toBe('/stations/7')
    })

    it.each([
      [{ disabled: true }, 'disabled'],
      [{ loading: true }, 'aria-disabled']
    ])('cannot be followed while %o', async (state, attribute) => {
      for (const target of [{ to: '/stations/7' }, { href: 'https://example.com/' }]) {
        const { wrapper } = await mountLinkButton({ ...target, ...state })
        expect(wrapper.find('a').exists()).toBe(false)
        expect(wrapper.get('button').attributes(attribute)).toBeDefined()
      }
    })
  })
})
