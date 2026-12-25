import { h, type FunctionalComponent } from 'vue'

function nativeElement (tag: 'a' | 'button'): FunctionalComponent {
  const element: FunctionalComponent = (_props, { attrs, slots }) => h(tag, attrs, slots.default?.())
  element.inheritAttrs = false
  return element
}

// Native elements for `<component :is>`. Given the name 'button', Vue would use a
// component the app registered as Button instead, when there is one.
export const NativeButton = nativeElement('button')
export const NativeLink = nativeElement('a')
