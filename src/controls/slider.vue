<template>
  <div class="cat-slider-wrapper" v-bind="rootAttrs">
    <input
      :id="fieldId"
      ref="sliderRef"
      :aria-describedby="mergedDescribedby"
      :aria-invalid="ariaInvalid"
      type="range"
      class="cat-slider"
      :class="sliderClasses"
      :value="currentValue"
      :min="min"
      :max="max"
      :step="step"
      :disabled="disabled"
      v-bind="controlAttrs"
      @input="handleInput"
      @mousedown="showTooltip = true"
      @mouseup="showTooltip = false"
      @touchstart="showTooltip = true"
      @touchend="showTooltip = false"
    >
    <div
      v-if="tooltip && showTooltip"
      class="cat-slider-tooltip"
      :style="tooltipStyle"
    >
      {{ currentValue }}
    </div>
    <div v-if="hasTicks" class="cat-slider-ticks">
      <slot />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, useSlots, provide, inject, useAttrs } from 'vue'
import { filterAttrs, isRootAttr, isControlAttr } from '../util/attrs'
import type { SliderSize, SliderVariant } from './types'
import { FieldIdKey, FieldDescribedbyKey, FieldVariantKey } from './types'

// Wraps a native <input type="range"> beside its tooltip and ticks, so
// fallthrough attributes are routed by hand rather than landing on both the
// wrapper and the control.
defineOptions({
  inheritAttrs: false
})

const attrs = useAttrs()

// class and style reach both; a bubbling listener is the wrapper's alone.
const rootAttrs = computed(() => filterAttrs(attrs, isRootAttr))
const controlAttrs = computed(() => filterAttrs(attrs, isControlAttr))

const fieldId = inject(FieldIdKey, undefined)

interface Props {
  /**
   * The v-model value of the slider.
   */
  modelValue?: number

  /**
   * Minimum value.
   * @default 0
   */
  min?: number

  /**
   * Maximum value.
   * @default 100
   */
  max?: number

  /**
   * Step increment.
   * @default 1
   */
  step?: number

  /**
   * The size of the slider.
   * @values small, normal, medium, large
   */
  size?: SliderSize

  /**
   * The color variant of the slider.
   * @values primary, link, info, success, warning, danger
   */
  variant?: SliderVariant
  /** id of an element describing the control (bound as aria-describedby), merged with a wrapping cat-field's message id. */
  ariaDescribedby?: string

  /**
   * Whether the slider is disabled.
   * @default false
   */
  disabled?: boolean

  /**
   * Whether to show a tooltip with the current value.
   * @default false
   */
  tooltip?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: undefined,
  min: 0,
  max: 100,
  step: 1,
  size: undefined,
  variant: undefined,
  ariaDescribedby: undefined,
  disabled: false,
  tooltip: false
})

const emit = defineEmits<{
  'update:modelValue': [value: number]
}>()

// Merge the wrapping cat-field's help-message id (if any) with the
// component's own ariaDescribedby, and reflect a danger validation state
// (the field's or this component's own variant) as aria-invalid.
const fieldDescribedby = inject(FieldDescribedbyKey, undefined)
const fieldVariant = inject(FieldVariantKey, undefined)
const mergedDescribedby = computed(() => {
  const parts = [props.ariaDescribedby, fieldDescribedby?.value].filter(Boolean)
  return parts.length > 0 ? parts.join(' ') : undefined
})
const ariaInvalid = computed(() => {
  return (props.variant === 'danger' || fieldVariant?.value === 'danger') ? 'true' : undefined
})

const slots = useSlots()
const sliderRef = ref<HTMLInputElement>()
const showTooltip = ref(false)

// Compute the actual value, defaulting to midpoint if undefined
const currentValue = computed(() => {
  return props.modelValue ?? ((props.max + props.min) / 2)
})

const hasTicks = computed(() => !!slots.default)

const tooltipStyle = computed(() => {
  const percentage = ((currentValue.value - props.min) / (props.max - props.min)) * 100
  return {
    left: `${percentage}%`
  }
})

const sliderClasses = computed(() => {
  const classes: string[] = []

  if (props.size) {
    classes.push(`is-${props.size}`)
  }

  if (props.variant) {
    classes.push(`is-${props.variant}`)
  }

  return classes
})

function handleInput (event: Event) {
  const target = event.target as HTMLInputElement
  const value = Number.parseFloat(target.value)
  emit('update:modelValue', value)
}

function setValue (value: number) {
  if (!props.disabled) {
    emit('update:modelValue', value)
  }
}

provide('sliderSetValue', setValue)
</script>

<style lang="scss" scoped>
@use "bulma/sass/utilities/initial-variables" as *;
@use "bulma/sass/utilities/derived-variables" as *;

.cat-slider-wrapper {
  position: relative;
  width: 100%;

  .cat-slider {
    -webkit-appearance: none;
    appearance: none;
    width: 100%;
    height: 0.5rem;
    border-radius: var(--bulma-radius-rounded);
    background: var(--bulma-grey-lighter);
    margin: 1rem 0;

    // Mouse clicks shouldn't show the focus ring, but keyboard focus must
    // (WCAG SC 2.4.7 Focus Visible). Suppress the default outline and apply
    // a custom one only for :focus-visible (keyboard / programmatic focus).
    outline: none;

    &:focus-visible {
      // Use Bulma's --bulma-focus-* tokens (rather than $link directly) so
      // consumers can theme the focus color independently of the link color.
      outline: 2px solid hsl(var(--bulma-focus-h), var(--bulma-focus-s), var(--bulma-focus-l));
      outline-offset: 4px;
      // Page color in the gap, so the ring also shows on a tinted panel.
      box-shadow: 0 0 0 4px var(--bulma-scheme-main);
      border-radius: var(--bulma-radius-rounded);
    }

    &::-webkit-slider-thumb {
      -webkit-appearance: none;
      appearance: none;
      width: 1rem;
      height: 1rem;
      border-radius: 50%;
      background: var(--bulma-grey-dark);
      cursor: pointer;
      border: 1px solid var(--bulma-grey-dark);
    }

    &::-moz-range-thumb {
      width: 1rem;
      height: 1rem;
      border-radius: 50%;
      background: var(--bulma-grey-dark);
      cursor: pointer;
      border: 1px solid var(--bulma-grey-dark);
    }

    &:disabled {
      opacity: 0.5;
      cursor: not-allowed;

      &::-webkit-slider-thumb {
        cursor: not-allowed;
      }

      &::-moz-range-thumb {
        cursor: not-allowed;
      }
    }

    // Size variants
    &.is-small {
      height: 0.375rem;

      &::-webkit-slider-thumb {
        width: 0.75rem;
        height: 0.75rem;
      }

      &::-moz-range-thumb {
        width: 0.75rem;
        height: 0.75rem;
      }
    }

    &.is-medium {
      height: 0.625rem;

      &::-webkit-slider-thumb {
        width: 1.25rem;
        height: 1.25rem;
      }

      &::-moz-range-thumb {
        width: 1.25rem;
        height: 1.25rem;
      }
    }

    &.is-large {
      height: 0.75rem;

      &::-webkit-slider-thumb {
        width: 1.5rem;
        height: 1.5rem;
      }

      &::-moz-range-thumb {
        width: 1.5rem;
        height: 1.5rem;
      }
    }

    // Color variants
    @each $name, $var in (
      "primary": "--bulma-primary",
      "link": "--bulma-link",
      "info": "--bulma-info",
      "success": "--bulma-success",
      "warning": "--bulma-warning",
      "danger": "--bulma-danger"
    ) {
      &.is-#{$name} {
        &::-webkit-slider-thumb {
          background: var(#{$var});
          border-color: var(#{$var});
        }

        &::-moz-range-thumb {
          background: var(#{$var});
          border-color: var(#{$var});
        }
      }
    }
  }

  .cat-slider-ticks {
    display: flex;
    justify-content: space-between;
    margin-top: -0.5rem;
    font-size: var(--bulma-size-small);
    // Text on the page background, so it needs a scheme token rather than a
    // palette color. `--bulma-grey` is hsl(221, 14%, 48%) in *both* schemes by
    // design, which reads fine on white (4.68:1) and fails on the dark
    // background (3.97:1, measured with axe). `--bulma-text-weak` is the same
    // 48% in light — so this changes nothing there — and lifts to 53% in dark,
    // clearing AA at 4.63:1.
    color: var(--bulma-text-weak);
  }

  .cat-slider-tooltip {
    position: absolute;
    top: -2.5rem;
    transform: translateX(-50%);
    // Deliberately theme-independent, like cat-tooltip's bubble: the surface is
    // always dark, so white on it is correct in both schemes rather than a
    // palette color that forgot to adapt. 12.7:1 either way.
    background: var(--bulma-grey-darker);
    color: var(--bulma-white);
    padding: 0.25rem 0.5rem;
    border-radius: var(--bulma-radius);
    font-size: var(--bulma-size-small);
    white-space: nowrap;
    pointer-events: none;
    z-index: 10;

    &::after {
      content: '';
      position: absolute;
      top: 100%;
      left: 50%;
      transform: translateX(-50%);
      border: 0.25rem solid transparent;
      border-top-color: var(--bulma-grey-darker);
    }
  }
}
</style>
