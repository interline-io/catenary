<template>
  <nav class="pagination cat-pagination" :class="paginationClasses" role="navigation" aria-label="pagination">
    <button
      type="button"
      class="pagination-previous"
      :class="{ 'is-disabled': isFirst }"
      :aria-disabled="isFirst || undefined"
      :aria-label="ariaPreviousLabel"
      @click="changePage(current - 1)"
    >
      <cat-icon icon="chevron-left" />
    </button>
    <button
      type="button"
      class="pagination-next"
      :class="{ 'is-disabled': isLast }"
      :aria-disabled="isLast || undefined"
      :aria-label="ariaNextLabel"
      @click="changePage(current + 1)"
    >
      <cat-icon icon="chevron-right" />
    </button>
    <ul class="pagination-list">
      <!-- One keyed list, so a page's button stays the same element, and keeps focus,
           as the range moves to include that page. -->
      <li v-for="item in items" :key="item">
        <button
          v-if="typeof item === 'number'"
          type="button"
          class="pagination-link"
          :class="{ 'is-current': item === current }"
          :aria-label="`Page ${item}`"
          :aria-current="item === current ? 'page' : undefined"
          @click="changePage(item)"
        >
          {{ item }}
        </button>
        <span v-else class="pagination-ellipsis" aria-hidden="true">&hellip;</span>
      </li>
    </ul>
  </nav>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { PaginationSize, PaginationPosition } from './types'
import CatIcon from './icon.vue'

/**
 * Pagination component with Bulma styling.
 * Provides navigation between pages of content.
 *
 * @component cat-pagination
 * @example
 * <cat-pagination v-model:current="page" :total="100" :per-page="10" />
 * <cat-pagination v-model:current="page" :total="500" size="small" position="centered" />
 */

defineOptions({
  inheritAttrs: true
})

interface Props {
  /**
   * Total number of items to paginate.
   */
  total: number

  /**
   * Number of items per page.
   * @default 20
   */
  perPage?: number

  /**
   * Position of the pagination using Bulma alignment classes.
   * @default 'right'
   */
  position?: PaginationPosition

  /**
   * Size of the pagination using Bulma size classes.
   * @default undefined (normal size)
   */
  size?: PaginationSize

  /**
   * Number of page links to show before the current page.
   * @default 1
   */
  rangeBefore?: number

  /**
   * Number of page links to show after the current page.
   * @default 1
   */
  rangeAfter?: number

  /**
   * Use rounded pagination style.
   * @default false
   */
  rounded?: boolean

  /**
   * Accessible label for the previous-page button (icon-only).
   * @default 'Previous page'
   */
  ariaPreviousLabel?: string

  /**
   * Accessible label for the next-page button (icon-only).
   * @default 'Next page'
   */
  ariaNextLabel?: string
}

const props = withDefaults(defineProps<Props>(), {
  perPage: 20,
  position: 'right',
  size: undefined,
  rangeBefore: 1,
  rangeAfter: 1,
  rounded: false,
  ariaPreviousLabel: 'Previous page',
  ariaNextLabel: 'Next page'
})

const current = defineModel<number>('current', { default: 1 })

const pageCount = computed(() => {
  // Guard against edge cases
  if (props.total <= 0 || props.perPage <= 0) return 0
  return Math.ceil(props.total / props.perPage)
})

const isFirst = computed(() => current.value <= 1)
const isLast = computed(() => pageCount.value === 0 || current.value >= pageCount.value)

const hasFirst = computed(() => current.value >= props.rangeBefore + 2)
const hasFirstEllipsis = computed(() => current.value >= props.rangeBefore + 4)

const hasLast = computed(() => current.value <= pageCount.value - (1 + props.rangeAfter))
const hasLastEllipsis = computed(() => current.value < pageCount.value - (2 + props.rangeAfter))

const pagesInRange = computed(() => {
  let left = Math.max(1, current.value - props.rangeBefore)
  if (left - 1 === 2) left--

  let right = Math.min(current.value + props.rangeAfter, pageCount.value)
  if (pageCount.value - right === 2) right++

  const pages: number[] = []
  for (let i = left; i <= right; i++) {
    pages.push(i)
  }
  return pages
})

// The list in order: the first and last pages, an ellipsis for each gap, and the range.
const items = computed(() => {
  const list: (number | 'gap-before' | 'gap-after')[] = [...pagesInRange.value]
  if (hasFirstEllipsis.value) list.unshift('gap-before')
  if (hasFirst.value) list.unshift(1)
  if (hasLastEllipsis.value) list.push('gap-after')
  if (hasLast.value) list.push(pageCount.value)
  return list
})

const paginationClasses = computed(() => {
  const classes: string[] = []

  if (props.position) {
    classes.push(`is-${props.position}`)
  }

  if (props.size) {
    classes.push(`is-${props.size}`)
  }

  if (props.rounded) {
    classes.push('is-rounded')
  }

  return classes
})

function changePage (page: number) {
  if (page >= 1 && page <= pageCount.value) {
    current.value = page
  }
}
</script>

<style lang="scss" scoped>
.cat-pagination {
  .pagination-previous,
  .pagination-next,
  .pagination-link {
    cursor: pointer;

    &.is-disabled {
      cursor: not-allowed;
    }
  }
}
</style>
