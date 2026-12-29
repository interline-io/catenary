<template>
  <div class="control">
    <component
      :is="root.is"
      class="button"
      :class="buttonClasses"
      :aria-label="ariaLabel"
      :aria-pressed="ariaPressed"
      :aria-expanded="ariaExpanded"
      :aria-haspopup="ariaHaspopup"
      :aria-controls="ariaControls"
      :aria-busy="loading || undefined"
      :title="title"
      v-bind="{ ...root.props, ...$attrs }"
      @click="handleClick"
    >
      <!-- While loading, Bulma's is-loading draws the spinner over the icons and
           label. They turn transparent but stay, so the button keeps its size. -->
      <cat-icon v-if="iconLeft" :icon="iconLeft" :size="iconSize" />
      <cat-icon v-if="isIconOnly" :icon="icon" :size="iconSize" />
      <span v-if="$slots.default || label">
        <!-- The spinner has no text alternative, so the loading state joins the
             label in the accessible name ("Loading Save"). A button named by
             aria-label keeps that name and relies on aria-busy. Inside the
             label because Bulma spaces an icon by its place among its siblings. -->
        <span v-if="loading" class="is-sr-only">{{ ariaLoadingLabel }}</span>
        <slot>{{ label }}</slot>
      </span>
      <cat-icon v-if="iconRight" :icon="iconRight" :size="iconSize" />
    </component>
  </div>
</template>

<script setup lang="ts">
import { computed, useSlots } from 'vue'
import type { RouteLocationRaw } from 'vue-router'
import type { ButtonVariant, ButtonSize } from './types'
import CatIcon from './icon.vue'
import CatLink from './link.vue'
import { NativeButton, NativeLink } from '../util/native-element'
import { sanitizeUrl } from '../util/sanitize'

/**
 * Button component with Bulma styling.
 * Supports variants, sizes, loading state, and standard button features.
 *
 * @component cat-button
 * @example
 * <cat-button>Click me</cat-button>
 * <cat-button variant="primary" @click="handleClick">Save</cat-button>
 * <cat-button variant="danger" :loading="isLoading">Delete</cat-button>
 * <cat-button :to="{ name: 'stations' }">Stations</cat-button>
 */

// Inherit native button attributes
defineOptions({
  inheritAttrs: false
})

const slots = useSlots()

const emit = defineEmits<{
  click: [event: MouseEvent]
}>()

// A loading button can still be pressed, so it swallows the click: no form submits,
// and nothing around the button hears one.
function handleClick (event: MouseEvent): void {
  if (props.loading) {
    event.preventDefault()
    event.stopPropagation()
    return
  }
  if (!props.disabled) {
    emit('click', event)
  }
}

interface Props {
  /**
   * Button color variant using Bulma color classes.
   */
  variant?: ButtonVariant

  /**
   * Button size using Bulma size classes.
   * @default undefined (normal size)
   */
  size?: ButtonSize

  /**
   * Show loading spinner and ignore presses. The button keeps keyboard focus,
   * and is marked `aria-disabled` rather than `disabled`.
   * @default false
   */
  loading?: boolean

  /**
   * Disable button interaction.
   * @default false
   */
  disabled?: boolean

  /**
   * Use outlined button style.
   * When true without a variant, defaults to 'dark' variant for a neutral black outline.
   * @default false
   */
  outlined?: boolean

  /**
   * Use inverted button style (for dark backgrounds).
   * @default false
   */
  inverted?: boolean

  /**
   * Make button full width.
   * @default false
   */
  fullwidth?: boolean

  /**
   * Make button rounded.
   * @default false
   */
  rounded?: boolean

  /**
   * HTML button type attribute.
   * @default 'button'
   */
  type?: 'button' | 'submit' | 'reset'

  // Route this button goes to. Renders a `cat-link` styled as a button.
  to?: RouteLocationRaw

  // Key of a route in the app's route map, as on `cat-link`.
  routeKey?: string

  // URL this button goes to, for a page outside the app's router. Renders an
  // `<a>` styled as a button. A URL that could run a script opens a blank page.
  href?: string

  // Where a link opens, such as `_blank` for a new tab.
  target?: string

  /**
   * Render an icon-only button. The MDI icon becomes the button's sole content
   * (use this instead of slotting a bare `<cat-icon>`, which renders at the
   * wrong size and inflates the button's height).
   *
   * Ignored when a default slot, `label`, `iconLeft`, or `iconRight` is present.
   *
   * Accessibility: an icon-only button has no text, so you MUST supply an
   * accessible name via `aria-label` / `aria-labelledby` (or wrap it in
   * `<cat-tooltip>` and label it). The rendered icon is marked `aria-hidden`.
   * @example <cat-button variant="primary" icon="magnify" aria-label="Search" />
   * @default undefined
   */
  icon?: string

  /**
   * Icon to display on the left side of the button.
   * @default undefined
   */
  iconLeft?: string

  /**
   * Icon to display on the right side of the button.
   * @default undefined
   */
  iconRight?: string

  /**
   * Button label text (alternative to using default slot).
   */
  label?: string

  /**
   * Accessible name, bound as `aria-label` on the native button element.
   * Required for icon-only buttons, which render no text. Declared as a
   * prop (rather than relying on attribute fallthrough) so consumers with
   * `strictTemplates` enabled can pass `aria-label` without a type error.
   */
  ariaLabel?: string

  /**
   * Toggle state, bound as `aria-pressed`. Use for a button that turns
   * something on and off in place (a theme switch, a "pin" control) rather
   * than one that navigates or submits.
   *
   * Give a toggle button a label that names what it controls and keep it
   * fixed — `aria-pressed` carries the state. A label that instead names the
   * current state ("Dark Mode") is ambiguous with one naming the action, and
   * screen reader users cannot tell which convention a given button follows.
   */
  ariaPressed?: boolean

  /**
   * Disclosure state, bound as `aria-expanded`, for a button that shows and
   * hides a region. Pair with `ariaControls` pointing at that region's id.
   */
  ariaExpanded?: boolean

  /**
   * Bound as `aria-haspopup`, for a button that opens a popup. Name the kind
   * of popup it opens; `true` is equivalent to `'menu'`.
   */
  ariaHaspopup?: 'dialog' | 'menu' | 'listbox' | 'tree' | 'grid' | 'true' | boolean

  /**
   * Id of the element this button controls, bound as `aria-controls`. Goes
   * with `ariaExpanded` or `ariaHaspopup`.
   */
  ariaControls?: string

  /**
   * Advisory text, bound as `title` on the native button element (shown as
   * the browser's native tooltip). Declared as a prop for the same
   * `strictTemplates` reason as `ariaLabel`.
   */
  title?: string

  /**
   * Visually hidden text exposed while `loading` is true, since the spinner
   * glyph has no text alternative. The button also carries `aria-busy`.
   * @default 'Loading'
   */
  ariaLoadingLabel?: string
}

const props = withDefaults(defineProps<Props>(), {
  variant: undefined,
  size: undefined,
  loading: false,
  disabled: false,
  outlined: false,
  inverted: false,
  fullwidth: false,
  rounded: false,
  type: 'button',
  to: undefined,
  routeKey: undefined,
  href: undefined,
  target: undefined,
  icon: undefined,
  iconLeft: undefined,
  iconRight: undefined,
  label: undefined,
  ariaLabel: undefined,
  ariaPressed: undefined,
  ariaExpanded: undefined,
  ariaHaspopup: undefined,
  ariaControls: undefined,
  title: undefined,
  ariaLoadingLabel: 'Loading'
})

const isIconOnly = computed((): boolean =>
  !!props.icon && !props.label && !props.iconLeft && !props.iconRight && !slots.default)

// A link cannot be disabled, so a disabled or loading one renders as a button.
//
// The browser takes focus away from a button that becomes `disabled`, so a loading
// one is `aria-disabled` instead.
const root = computed(() => {
  const unavailable = props.disabled || props.loading
  if (!unavailable && (props.to || props.routeKey)) {
    return { is: CatLink, props: { to: props.to, routeKey: props.routeKey, target: props.target } }
  }
  if (!unavailable && props.href) {
    return { is: NativeLink, props: { href: sanitizeUrl(props.href), target: props.target } }
  }
  return {
    is: NativeButton,
    props: {
      'type': props.type,
      'disabled': props.disabled,
      'aria-disabled': (props.loading && !props.disabled) || undefined
    }
  }
})

const buttonClasses = computed(() => {
  const classes: string[] = []

  // If outlined is used without a variant, default to 'dark' to avoid white-on-white in Bulma 1.x
  const effectiveVariant = props.variant || (props.outlined ? 'dark' : undefined)

  if (effectiveVariant) {
    classes.push(`is-${effectiveVariant}`)
  }

  if (props.size) {
    classes.push(`is-${props.size}`)
  }

  if (props.outlined) {
    classes.push('is-outlined')
  }

  if (props.inverted) {
    classes.push('is-inverted')
  }

  if (props.fullwidth) {
    classes.push('is-fullwidth')
  }

  if (props.rounded) {
    classes.push('is-rounded')
  }

  if (props.loading) {
    classes.push('is-loading')
  }

  return classes
})

// Map button size to appropriate icon size
// Following Bulma's icon-in-button patterns
const iconSize = computed((): 'small' | 'medium' | 'large' | undefined => {
  // For small/normal buttons, use small icons
  // For medium buttons, use default (undefined) icons
  // For large buttons, use medium icons
  if (props.size === 'large') {
    return 'medium'
  }
  if (props.size === 'medium') {
    return undefined // default size
  }
  // small or normal button -> small icon
  return 'small'
})
</script>

<style lang="scss" scoped>
// Bulma draws only the `disabled` attribute as unavailable. The two deltas are what
// Bulma changes on hover and press.
.button[aria-disabled="true"] {
  --bulma-button-background-l-delta: 0%;
  --bulma-button-border-l-delta: 0%;

  box-shadow: var(--bulma-button-disabled-shadow);
  opacity: var(--bulma-button-disabled-opacity);
  cursor: not-allowed;

  // Bulma's spinner has the color that shows on the variant, so an inverted button
  // takes the variant's color while loading.
  &.is-inverted.is-loading {
    background-color: hsl(var(--bulma-button-h), var(--bulma-button-s), var(--bulma-button-background-l));
  }
}
</style>
