import CatenaryPlugin, { LinkComponentKey } from '../../../src/index'
import { NuxtLink } from '#components'

export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.vueApp.use(CatenaryPlugin)
  nuxtApp.vueApp.provide(LinkComponentKey, NuxtLink)
})
