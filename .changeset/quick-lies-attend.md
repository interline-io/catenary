---
"@interline-io/catenary": minor
---

`cat-button` renders a link when it goes somewhere, so a link that looks like a button gets the same markup, icons and focus ring as one. `to` and `route-key` go to a route through `cat-link`, and `href` goes to a page outside the app's router, with `target` for a new tab. A disabled or loading one renders as a disabled `<button>`, since a link cannot be disabled.

`cat-link` can render an app's own link component in place of Vue Router's `RouterLink`. Provide the component under the new `LinkComponentKey`, such as `NuxtLink` to keep its prefetching.
