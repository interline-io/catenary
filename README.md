<figure>
  <img src="./docs/catbus.jpg" alt="still from the film 'My Neighbor Toroto' showing the Catbus in front of a train with a catenary power supply" />
  <figcaption><a href="https://ghibli.fandom.com/wiki/Catbus?file=Carbus_and_Everyone.jpg">Film still © Studio Ghibli</a></figcaption>
</figure>

# Catenary

A Vue 3 UI controls library built on [Bulma](https://bulma.io/) and [Material Design Icons](https://pictogrammers.com/library/mdi/). Catenary provides 30 general-purpose, domain-agnostic components designed to be reusable across any application.

Published to GitHub Packages as `@interline-io/catenary`.

## Installation

Configure your project to use the GitHub Packages registry for the `@interline-io` scope. Add to your project's `.npmrc`:

```
@interline-io:registry=https://npm.pkg.github.com
```

Then install:

```bash
pnpm add @interline-io/catenary
```

### Peer dependencies

Your project must provide:

- `vue` 3.5+
- `bulma` 1.0+ -- CSS framework (configured and loaded by your app)
- `@mdi/font` 7.4+ -- optional: Material Design Icons webfont, for icon names you have not registered (see [Icons](#icons))

`date-fns` 4.x is a direct dependency and installed automatically.

## Usage

### Vue plugin (recommended)

Register all components globally with the `cat-` prefix:

```ts
import { createApp } from 'vue'
import CatenaryPlugin from '@interline-io/catenary'
import '@interline-io/catenary/style.css'

const app = createApp(App)
app.use(CatenaryPlugin)
app.mount('#app')
```

Components are then available everywhere as `<cat-button>`, `<cat-input>`, `<cat-modal>`, etc.

### Individual imports

For tree-shaking, import only the components you need:

```ts
import { CatButton, CatInput, CatField } from '@interline-io/catenary'
import '@interline-io/catenary/style.css'
```

### Nuxt

Create a plugin file to register the components:

```ts
// app/plugins/catenary.ts
import CatenaryPlugin from '@interline-io/catenary'
import '@interline-io/catenary/style.css'

export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.vueApp.use(CatenaryPlugin)
})
```

No Nuxt module configuration is needed. The plugin handles global registration of all `cat-*` components.

`cat-link`, and a `cat-button` that goes to a route, render Vue Router's `RouterLink`. To keep the prefetching `NuxtLink` does, provide that component in the same plugin:

```ts
import { LinkComponentKey } from '@interline-io/catenary'
import { NuxtLink } from '#components'

nuxtApp.vueApp.provide(LinkComponentKey, NuxtLink)
```

### Bulma and icon CSS

The `@interline-io/catenary/style.css` export includes the component-scoped styles extracted from the library, and the shared [keyboard focus](#keyboard-focus) styles. It does **not** include the full Bulma stylesheet, which you load in your app's global styles:

```scss
// In your app's main stylesheet or entry point
@use "bulma/sass" with (
  $primary: #9e0e84,  // customize as needed
);

// Only if you use icons you have not registered (see Icons)
@use "@mdi/font/css/materialdesignicons.css";
```

Or via CDN/link tags if you prefer.

### Icons

Icon props take [Material Design Icons](https://pictogrammers.com/library/mdi/) names without the `mdi-` prefix. A registered name renders as an inline SVG; any other name renders the `@mdi/font` class, so that needs the webfont loaded. Catenary registers the icons its own controls use. Register yours with path data from `@mdi/js` (a dependency of your app), and an app that registers every icon it uses can drop the webfont:

```ts
import { mdiAccount, mdiCog } from '@mdi/js'

app.use(CatenaryPlugin, { icons: { account: mdiAccount, cog: mdiCog } })
// or, outside the plugin: registerIcons({ account: mdiAccount })
```

Two opt-in plugin options, both off by default:

- `strictIcons: 'warn' | 'error'` reports a name that is not registered, which would show nothing without the webfont. `'warn'` logs once per name outside production; `'error'` throws while rendering, for test suites.
- `iconSprite: true` draws each icon as a `<use>` of a shared `<symbol>`, so each path appears once per page. Place `<cat-icon-sprite />` once, last in your root layout. It holds every registered icon rather than only the page's, because a server render cannot know the icons of async components that render after it; that also keeps hydration in step. Without a mounted sprite, icons fall back to inline paths and warn in development.

### Keyboard focus

Every control shows keyboard focus in both themes, and so do your app's own links, plain buttons and Bulma `.button`s. The color is your `$link`, in the shade Bulma adjusts for contrast with each theme. A control on a colored surface, such as a message's close button, uses a text color instead. To use another color, set Bulma's focus variables on `body`, with a lightness that stands out in both themes:

```scss
body {
  --bulma-focus-h: 270deg;
  --bulma-focus-s: 60%;
  --bulma-focus-l: 60%;
}
```

## Components

### Form controls

| Component | Tag | Description |
|-----------|-----|-------------|
| CatButton | `<cat-button>` | Button with variants, sizes, loading state, icons. Renders a link when given `to`, `route-key` or `href` |
| CatSplitButton | `<cat-split-button>` | Button with an attached dropdown of related actions |
| CatCheckbox | `<cat-checkbox>` | Checkbox with v-model support |
| CatCheckboxGroup | `<cat-checkbox-group>` | Multiple checkboxes from an options array |
| CatRadio | `<cat-radio>` | Radio button |
| CatSwitch | `<cat-switch>` | Toggle switch |
| CatInput | `<cat-input>` | Text input with icons, types, variants |
| CatTextarea | `<cat-textarea>` | Multi-line text input |
| CatSelect | `<cat-select>` | Select dropdown |
| CatTaginput | `<cat-taginput>` | Tag-based input with autocomplete and custom options |
| CatDatepicker | `<cat-datepicker>` | Calendar date picker with single/multiple selection |
| CatField | `<cat-field>` | Form field wrapper (labels, horizontal layout, addons, grouping) |
| CatSlider | `<cat-slider>` | Range slider |
| CatSliderTick | `<cat-slider-tick>` | Tick mark for slider |

### Layout and navigation

| Component | Tag | Description |
|-----------|-----|-------------|
| CatTabs | `<cat-tabs>` | Tab navigation |
| CatTabItem | `<cat-tab-item>` | Individual tab panel |
| CatSteps | `<cat-steps>` | Stepper / wizard with progress list and one panel at a time |
| CatStepItem | `<cat-step-item>` | Individual step panel |
| CatDropdown | `<cat-dropdown>` | Dropdown menu |
| CatDropdownItem | `<cat-dropdown-item>` | Item within a dropdown |
| CatModal | `<cat-modal>` | Modal dialog with sizes, fullscreen, footer slots |
| CatCard | `<cat-card>` | Card container with optional expand/collapse |

### Data display

| Component | Tag | Description |
|-----------|-----|-------------|
| CatTable | `<cat-table>` | Data table with sortable columns |
| CatTableColumn | `<cat-table-column>` | Column definition for table |
| CatPagination | `<cat-pagination>` | Page navigation |
| CatTag | `<cat-tag>` | Badge/label tag |
| CatNotification | `<cat-notification>` | Notification banner |
| CatMsg | `<cat-msg>` | Message box with icon, expand/collapse, close |

### Utilities

| Component | Tag | Description |
|-----------|-----|-------------|
| CatIcon | `<cat-icon>` | Material Design Icon wrapper |
| CatLoading | `<cat-loading>` | Loading spinner overlay |
| CatTooltip | `<cat-tooltip>` | Tooltip overlay |
| CatSearchBar | `<cat-search-bar>` | Search input with clear button |
| CatThemeToggle | `<cat-theme-toggle>` | Light/dark theme switcher |

## Variants and sizes

Most components accept `variant` and `size` props. The core set is:

```
Variants: primary, link, info, success, warning, danger
Sizes:    small, normal, medium, large
```

Some components extend these (e.g., buttons add `white`, `light`, `dark`, `text`, `ghost`). All variant and size constants are exported as TypeScript types and runtime arrays:

```ts
import { CoreVariants, ButtonVariants, type ButtonVariant } from '@interline-io/catenary'
```

## CSS conventions

Components follow a consistent class naming pattern:

- Root element gets both the Bulma class and a `cat-` prefixed class: `class="card cat-card"`
- Bulma helper classes are used directly for spacing, typography, and flexbox
- Custom classes invented by the library always use the `cat-` prefix
- Variant styles use SCSS `@each` loops over Bulma CSS variables

## Development

Requires **Node v22.21.1** (see `.nvmrc`) and **pnpm**.

```bash
pnpm install
pnpm dev              # Start Nuxt playground at localhost:3000
pnpm build            # Build library (dist/catenary.js + types)
pnpm test             # Run tests (vitest + jsdom)
pnpm lint             # ESLint (incl. eslint-plugin-vuejs-accessibility)
pnpm typecheck        # vue-tsc + nuxi typecheck
pnpm check            # Lint + typecheck (runs both in sequence)
pnpm changeset        # Record a user-facing change for the next release
```

The `playground/` directory is a Nuxt app with interactive demos for every component. It is a devDependency and is not included in the published package.

## Publishing

Releases are managed with [Changesets](https://github.com/changesets/changesets). PRs that ship a user-facing change should include a changeset file (run `pnpm changeset` and commit the generated `.changeset/*.md`). On merge to `main`, the `Release` workflow opens or updates a "Version Packages" PR that bumps the version and updates `CHANGELOG.md`; merging that PR publishes a new release to GitHub Packages under the `latest` dist-tag.

Every push also publishes a build to GitHub Packages, so any commit is installable: `<version>-main.<sha>` under the `main` dist-tag for a push to `main`, and `<version>-branch.<branch>.<sha>` under the branch name for any other branch, where `<version>` is `package.json`'s. These are prereleases, which no range such as `^0.19.0` matches, so a consuming app gets one only by pinning its exact version. Use them to test a change before it is released, or to run a particular `main` commit.
