# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Catenary is a **standalone Vue 3 component library** (not a Nuxt module) that provides generic, domain-agnostic UI controls built on Bulma CSS. It is extracted from the `t-controls` portion of `tlv2-ui` and published to GitHub Packages as `@interline-io/catenary`.

Consumers install it as a Vue plugin (`app.use(CatenaryPlugin)`) or import individual components (`import { CatButton } from '@interline-io/catenary'`).

## Commands

```bash
pnpm dev              # Start Nuxt playground dev server
pnpm dev:prepare      # Prepare Nuxt playground types
pnpm build            # Build library (vite + vue-tsc declarations)
pnpm test             # Run all tests (vitest)
pnpm test -- -t "test name"  # Run a single test by name
pnpm test -- src/controls/button.test.ts  # Run a single test file
pnpm lint             # ESLint (incl. eslint-plugin-vuejs-accessibility)
pnpm typecheck        # vue-tsc + nuxi typecheck
pnpm check            # Lint + typecheck
```

Requires **Node v22.21.1** (see `.nvmrc`). Use `fnm use` before running commands.

## Test Setup

Tests use **Vitest** with jsdom environment. Test files live alongside components in `src/controls/`. Test helpers are in `src/testutil/component-helpers.ts`.

## Architecture

### Library Entry Point

`src/index.ts` — Exports all components individually and as a Vue plugin (`CatenaryPlugin`). Also re-exports all types from `src/controls/types.ts`. When adding a new component, it must be registered in **four places** within this file: the import, the named export, the plugin `components` map, and the `GlobalComponents` type augmentation.

### Source Structure (`src/`)

- **controls/** — 31 Vue components (prefix `cat-`): button, input, modal, table, select, datepicker, taginput, etc. Styled with Bulma CSS. Components that use other controls import them explicitly (e.g., button imports icon, datepicker imports dropdown/input/select).
- **controls/types.ts** — Shared TypeScript types for variants, sizes, and injection keys (`FieldIdKey`).
- **testutil/** — Test helper utilities (mount helpers, variant/size generators, v-model testing, a11y checks).

### Dependencies

- **vue** (peer) — Vue 3.5+
- **bulma** — CSS framework (classes applied via computed properties, some SCSS imports)
- **@mdi/js** (dev, bundled) — Material Design Icons path data, inlined by the build, so it is a devDependency and only the registered paths ship. Icons render through `controls/icon-glyph.vue`: a name registered in `util/icons.ts` (Catenary registers every icon its controls use; apps add theirs via the plugin's `icons` option or `registerIcons`) is an inline SVG, any other falls back to the **@mdi/font** class (`mdi mdi-check`), an optional peer. When a control gains a built-in icon, register it in `util/icons.ts`. Per-app icon settings (`strictIcons`, `iconSprite`) live in an `IconContext` the plugin provides under `IconContextKey`; the sprite renders every registered icon because a server render cannot know the icons of async components that render after it.
- **date-fns** — Used only by the datepicker component

### CSS Conventions

Catenary is intentionally **Bulma-first**: reach for Bulma helpers/variables before inventing custom CSS. Components follow the pattern documented in the original `README-CLASSES.md`:

- Root element gets both Bulma class and `cat-` prefixed CSS class (e.g., `class="card cat-card"`)
- Bulma helpers used directly (spacing `m-*`/`p-*`, typography `is-size-*`, visibility `is-sr-only`/`is-hidden`, flex `is-flex`, etc.)
- Custom/invented CSS classes use the `cat-` prefix — and only fill gaps Bulma doesn't cover
- SCSS `@each` loops for variant styling

**Split Bulma tokens by whether they follow the theme.** Bulma 1.x switches light/dark at runtime by reassigning CSS custom properties. SCSS variables resolve at compile time, so anything colored from them keeps its light-theme value on a dark background — which is how `cat-tabs` ended up with 45 contrast failures in dark mode.

**Colors follow the theme, so use the runtime token, with no hex fallback:**

```scss
// Preferred — tracks the light/dark scheme cat-theme-toggle switches at runtime
.cat-thing {
  color: var(--bulma-text);
  border-color: var(--bulma-border);
  background-color: var(--bulma-scheme-main);
}

.cat-thing.is-active {
  border-color: var(--bulma-link-on-scheme);
}
```

**Not every `--bulma-*` color adapts, and the brand colors are the trap.** The scheme tokens above — `text`, `text-strong`, `text-weak`, `border`, `background`, `scheme-main` — flip with the theme on their own. A brand color does not: Bulma holds its lightness constant across schemes by design, so `var(--bulma-link)` is `rgb(35, 76, 139)` in *both*, and `var(--bulma-primary)` likewise. Which one you want depends on what the color is for:

| Use | Token | Why |
|---|---|---|
| Text or an indicator **on the page background** — an active label, an underline | `var(--bulma-link-on-scheme)` | The `-on-scheme` variants are the ones that shift for the background behind them (`rgb(35,77,140)` light, `rgb(89,139,214)` dark) |
| A **filled surface** — a button, a marker, a selected pill | `var(--bulma-primary)` for the fill, `var(--bulma-primary-invert)` for the text on it | The pair is designed to be legible together, so don't pick white or black by eye |
| A **translucent scrim** | `hsla(var(--bulma-scheme-h), var(--bulma-scheme-s), var(--bulma-scheme-main-l), 0.8)` | A solid token cannot carry alpha; the scheme's HSL parts can |

Getting this wrong is subtle rather than obvious: converting `cat-tabs` to `var(--bulma-link)` fixed 30 of its 45 dark-mode contrast failures and left 15, because the active-tab color still did not move. Measure the token in both themes rather than assuming the name implies adaptation.

**Focus rings come from `src/focus.scss`.** It gives every link, button and Bulma control a ring that shows in both themes, whatever the app's `$link`. A component adds its own `:focus-visible` rule only to inset the ring or to suit a colored surface, and takes the color from a runtime token, never a fixed white or black.

Components generally have their own token set too — `--bulma-tabs-link-active-color`, `--bulma-dropdown-item-color` — which resolve to the right thing *and* let a consumer restyle the component. Prefer those over the generic token when one exists.

**Sizing, spacing, radii, weights and breakpoints do not follow the theme, so keep the SCSS variable:**

```scss
@use "bulma/sass/utilities/initial-variables" as *;

.cat-thing {
  font-size: $size-7;
  border-radius: $radius-rounded;
  font-weight: $weight-semibold;
}

@media screen and (max-width: $tablet - 1px) { ... }
```

**Never a hex fallback.** This is what the rule originally guarded against and it still holds — the fallback drifts silently when the palette changes:

```scss
// Avoid
.cat-thing.is-active {
  border-color: var(--bulma-link, #485fc7);
}
```

A deliberately theme-independent color is fine when the surface it sits on is also theme-independent — `cat-tooltip`'s bubble is always dark, so white text on it is correct in both schemes. Say so in a comment when you do it.

**Check both themes.** Any component with a visible surface should be run through axe-core with `data-theme="dark"` as well as light before it ships. That is what would have caught the `cat-tabs` failures.

### Playground

`playground/` is a Nuxt 4 app (devDependency only) for interactive component demos. It registers all components via a plugin (`playground/app/plugins/catenary.ts`). Each control has a dedicated demo page under `playground/app/pages/controls/`.

### Publishing

Releases come from `.github/workflows/release.yml`: changesets opens a "Version Packages" PR, and merging it publishes the release under the `latest` dist-tag. `.github/workflows/publish.yml` also publishes a prerelease build of every push: `<version>-main.<sha>` under the `main` dist-tag for `main`, and `<version>-branch.<branch>.<sha>` under the branch name otherwise, where `<version>` is `package.json`'s. A consumer pins one by its exact version.

## Code Style

- 2-space indent, single quotes, no semicolons
- 1TBS brace style, space before function parens
- Vue `<script setup lang="ts">` with explicit imports (no Nuxt auto-imports)
- Package manager: **pnpm**

## PR Summary

When asked to "generate PR summary", run `git diff main...HEAD` and `git log main..HEAD --oneline` to analyze all changes on the current branch, then output a GitHub-flavored markdown PR description wrapped in a fenced code block so it can be copy-pasted. No emojis, no checklists. Use this structure:

```
## Summary
<high-level one paragraph description of the PR>

### <theme 1>
<bulleted details>

### <theme 2>
<bulleted details>

## Test plan
<manual verification steps relevant to the changes; do not include pnpm test/lint/typecheck as those are handled by CI>
```
