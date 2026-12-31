# @1024pix/ember-nebulix

## 2.0.0

### Major Changes

- [#120](https://github.com/1024pix/pix-ui-libs/pull/120) [`b3e262f`](https://github.com/1024pix/pix-ui-libs/commit/b3e262fb80b89eca7e22b5576de27c9123074657) - **Breaking changes**
  
  - PixAppLayout renders `<main id="main">` and `<footer id="footer">` tags: apps must remove their own from the `:main` and `:footer` blocks
  - PixAppLayout renders the `<aside>` tag around the `:navigation` block, and PixNavigation no longer does: apps using PixNavigation without PixAppLayout must wrap it in their own `<aside>`
  - PixAppLayout renders skip links to the content and the footer: apps must provide `@texts.skipToContent` and `@texts.skipToFooter`, and remove their own links
  - `--pix-navigation-text-color` now holds RGB channels: apps reading it must use `rgb(var(--pix-navigation-text-color))`, and apps setting it must provide channels
  - PixNavigationButton is wrapped in a `<div>`: apps must not target its link as a direct child of the navigation
  - PixNavigationButton keeps its attributes when the navigation is shrunk: apps must not align its content with their own classes, which would hide the icon
  - PixNavigationButton applies `@iconPlain` along with `@route`, which used to ignore it
  - Remove PixNavigationShrunkButton: use `<PixNavigationButton @iconOnly={{true}}>` instead
  
  PixAppLayout :
  
  - Add `@hideNavBar`, `@hideFooter` and `@isFullWidth` to adapt the layout to the current page
  - Add the `primary-light` value to `@variant`
  - Space out the entries of the `modulix` variant, and darken its mobile menu button
  - Only render the `<aside>` and `<footer>` tags when their block is provided
  
  PixNavigation :
  
  - Add `@displayShrunkNavigationButton` to show or hide the shrink button
  - Announce to screen readers whether the mobile menu is opened
  - Close the mobile menu with the escape key, and give the focus back to its button
  - Space out the entries of the opened mobile menu, which now applies the `gap` set by apps
  - Fix the color of the mobile menu button without PixAppLayout
  - Keep the whole footer of the mobile menu when the navigation has been shrunk on a larger screen
  
  PixNavigationButton :
  
  - Add `@iconOnly` to only display the icon, with the label in a tooltip
  - Close the tooltip with the escape key
  - Add `@step` (`past`, `current` or `upcoming`) for step-by-step navigations, styled by the `primary-light` layout variant
  - Set `aria-current` on the entry of the current route, and announce upcoming steps as disabled links
  - Remove the specific background of a pressed entry
  - Fix the contrast of the highlighted entries and of their focus outline
  - Shrinking the navigation now animates the buttons instead of rendering new ones
  - Shrunk buttons now keep `@model`, `@query` and `@target`, and use their label as accessible name
  
  PixStructureSwitcher : Announce to screen readers whether the list is opened

## 1.7.0

### Minor Changes

- [#193](https://github.com/1024pix/pix-ui-libs/pull/193) [`77bc619`](https://github.com/1024pix/pix-ui-libs/commit/77bc61985db774922ed2d2b18e4982a2d413045b) - PixCheckbox : Improve a11y for errors displayed

### Patch Changes

- [#459](https://github.com/1024pix/pix-ui-libs/pull/459) [`766a8cf`](https://github.com/1024pix/pix-ui-libs/commit/766a8cf691bd6b12e83f0debbbc87563968e2880) - The icon sprite and the icon map are now generated at build time, from one folder per icon.
  
  No change for apps using `<PixIcon>`. The symbol ids of `pix-sprite.svg` are now the icon names: apps referencing the sprite directly must update the ids that differed (e.g. `#arrowDown` → `#arrowBottom`, `#closeCircle` → `#cancel`, `#heart` → `#favorite`), including their `_plain` variants.

- [#458](https://github.com/1024pix/pix-ui-libs/pull/458) [`4bfd39a`](https://github.com/1024pix/pix-ui-libs/commit/4bfd39a59742cc565d2c76527a30bdc1b07f6094) - Styles, fonts, icon sprite and icon map now come from the internal `@1024pix/nebulix-styles` workspace package, shared with future framework bindings, and are embedded in this package at build time.
  
  No change for apps: the Sass is still published under `dist/styles` (existing `loadPaths` and `@use 'nebulix-styles'` keep working), and fonts and the icon sprite are still served under `/@1024pix/nebulix-ember/…`.

- [#580](https://github.com/1024pix/pix-ui-libs/pull/580) [`1ba175d`](https://github.com/1024pix/pix-ui-libs/commit/1ba175dc4296e76a9fa236362e5727abe314a308) - PixGauge :
  Remove the invalid `viewBox` set on the default version, which raised an error in the browser console.
  Warn when `@label` is missing instead of when it is defined.
  Warn when `@reachedLevel` is not between 0 and 8 or `@maxLevel` is not between 1 and 8.

- [#524](https://github.com/1024pix/pix-ui-libs/pull/524) [`7a27182`](https://github.com/1024pix/pix-ui-libs/commit/7a27182157ebe8d902f5693d6c7053e45b0bc95a) - Bugfix: Add a vertical-align property on Pix Icon to center it vertically

## 1.6.0

### Minor Changes

- [#477](https://github.com/1024pix/pix-ui-libs/pull/477) [`6bf65ed`](https://github.com/1024pix/pix-ui-libs/commit/6bf65edb1cd0b9710ca5766cb3aa79f2e050bac8) - Add `ticket` icon

## 1.5.0

### Minor Changes

- [#382](https://github.com/1024pix/pix-ui-libs/pull/382) [`4a099c5`](https://github.com/1024pix/pix-ui-libs/commit/4a099c5e5c87dac073eeb2216046cd2b254a570a) - PixButton :
  Add `current` value on `@loadingColor` args, which uses the button text color. It is the default loader color for the `tertiary` variant.

- [#404](https://github.com/1024pix/pix-ui-libs/pull/404) [`637a0e6`](https://github.com/1024pix/pix-ui-libs/commit/637a0e643efbc0799d43acc048e35b91ee5fbdcc) - Adds pix-spacing-20x to spacing.scss

## 1.4.0

### Minor Changes

- [#207](https://github.com/1024pix/pix-ui-libs/pull/207) [`4cacef6`](https://github.com/1024pix/pix-ui-libs/commit/4cacef6dde0b2ecbe98a81bf7b32b9ee69850b7d) - PixTag :
  Switch from inline element to block element when remove button displayed
  PixStepper :
  Remove bolder weight text on previous bullet point
  PixBlock:
  Add breakpoint to render different border radiusont mobile

## 1.3.0

### Minor Changes

- [#200](https://github.com/1024pix/pix-ui-libs/pull/200) [`5118f10`](https://github.com/1024pix/pix-ui-libs/commit/5118f10da4ec6b937ed8d53d720f064a53a41775) - PixTag
  Add args @variant and deprecated @color args

### Patch Changes

- [#200](https://github.com/1024pix/pix-ui-libs/pull/200) [`5118f10`](https://github.com/1024pix/pix-ui-libs/commit/5118f10da4ec6b937ed8d53d720f064a53a41775) - PixBlock :
  Default padding 6x applied only on primary variant instead of default block. condensed use 3x instead of none.

## 1.2.0

### Minor Changes

- [#121](https://github.com/1024pix/pix-ui-libs/pull/121) [`2dddfcb`](https://github.com/1024pix/pix-ui-libs/commit/2dddfcbc037ac3f93236f8125cbdd7160e34a62f) - Add `success-light` `error-light` on`@color` args
  Add `@textTransform` with 'uppercase' mode
  Add `@iconBefore` / `@iconAfter` to display icon with iconName value
  Add `@size` to display text with a smaller font-size
  Add `@type` to change border radius `squircle`

## 1.1.0

### Minor Changes

- [#38](https://github.com/1024pix/pix-ui-libs/pull/38) [`e8489cb`](https://github.com/1024pix/pix-ui-libs/commit/e8489cb7c6c85d288b7f134a57833c96dc894d39) - PixStepper :
   - Add props `@variant` with value `primary-light` to display stepper on darkest background
   - Add props `@hideLabel` to hide title subtitle

## 1.0.0

### Major Changes

- [#35](https://github.com/1024pix/pix-ui-libs/pull/35) [`ae449da`](https://github.com/1024pix/pix-ui-libs/commit/ae449da87441622c276d0befc61fd56d9fa67186) - Mise à jour de l'api des composant PixSelect / PixMultiSelect et PixFilterableAndSearchableSelect avec la nouvelle api `@texts`

- [#35](https://github.com/1024pix/pix-ui-libs/pull/35) [`ae449da`](https://github.com/1024pix/pix-ui-libs/commit/ae449da87441622c276d0befc61fd56d9fa67186) - Mise à jour de l'api de PixPagination pour utiliser `@texts`

- [#35](https://github.com/1024pix/pix-ui-libs/pull/35) [`ae449da`](https://github.com/1024pix/pix-ui-libs/commit/ae449da87441622c276d0befc61fd56d9fa67186) - Mise à jour de l'api de PixTag pour utiliser `@texts`

- [#35](https://github.com/1024pix/pix-ui-libs/pull/35) [`ae449da`](https://github.com/1024pix/pix-ui-libs/commit/ae449da87441622c276d0befc61fd56d9fa67186) - Mise à jour de l'api de PixNavigation pour utiliser `@texts`

- [#35](https://github.com/1024pix/pix-ui-libs/pull/35) [`ae449da`](https://github.com/1024pix/pix-ui-libs/commit/ae449da87441622c276d0befc61fd56d9fa67186) - Mise à jour de l'api de PixStepper pour utiliser `@texts`

- [#35](https://github.com/1024pix/pix-ui-libs/pull/35) [`ae449da`](https://github.com/1024pix/pix-ui-libs/commit/ae449da87441622c276d0befc61fd56d9fa67186) - Mise à jour l'api de PixCheckbox / PixRadioButton pour utiliser `@texts`

### Minor Changes

- [#35](https://github.com/1024pix/pix-ui-libs/pull/35) [`ae449da`](https://github.com/1024pix/pix-ui-libs/commit/ae449da87441622c276d0befc61fd56d9fa67186) - Adaptation des border radius du composant PixIndicatorCard

- [#32](https://github.com/1024pix/pix-ui-libs/pull/32) [`5dd29a8`](https://github.com/1024pix/pix-ui-libs/commit/5dd29a83d5683fbcc22d67e6fb2a3caca4eaa5a0) - Mise à jour des composants Pix UI de v62.0.0 à v62.3.1

- [#23](https://github.com/1024pix/pix-ui-libs/pull/23) [`780a620`](https://github.com/1024pix/pix-ui-libs/commit/780a620d5b1187c295813f3aecb53a713ed24ed3) - Ajout de la documentation et du typage JSDoc des composants @1024pix/nebulix-ember

- [#35](https://github.com/1024pix/pix-ui-libs/pull/35) [`ae449da`](https://github.com/1024pix/pix-ui-libs/commit/ae449da87441622c276d0befc61fd56d9fa67186) - Rendre le stepper cliquable

- [#19](https://github.com/1024pix/pix-ui-libs/pull/19) [`930596b`](https://github.com/1024pix/pix-ui-libs/commit/930596bfd70f5e77a31a96af9b3b88fc64e94898) - Générer et publier les déclarations typescript de @1024pix/nebulix-ember à partir de la JSDoc

- [#35](https://github.com/1024pix/pix-ui-libs/pull/35) [`ae449da`](https://github.com/1024pix/pix-ui-libs/commit/ae449da87441622c276d0befc61fd56d9fa67186) - Ajoute le variant `secondary` au composant `PixIconButton`

- [#26](https://github.com/1024pix/pix-ui-libs/pull/26) [`9262bef`](https://github.com/1024pix/pix-ui-libs/commit/9262bef7fd92e59bb126d80be574ab3a99e0e642) - Correction des regressions visuelles sur les composants suite à la nouvelle arborescence de composant de nebulix.

### Patch Changes

- [#35](https://github.com/1024pix/pix-ui-libs/pull/35) [`ae449da`](https://github.com/1024pix/pix-ui-libs/commit/ae449da87441622c276d0befc61fd56d9fa67186) - use FloatingUI instead of deprecated package npm PopperJs

- [#35](https://github.com/1024pix/pix-ui-libs/pull/35) [`ae449da`](https://github.com/1024pix/pix-ui-libs/commit/ae449da87441622c276d0befc61fd56d9fa67186) - Corrige la couleur de fond des input `text`

- [#35](https://github.com/1024pix/pix-ui-libs/pull/35) [`ae449da`](https://github.com/1024pix/pix-ui-libs/commit/ae449da87441622c276d0befc61fd56d9fa67186) - Remove ember-lifeline inside nebulix/ember
  m

- [#35](https://github.com/1024pix/pix-ui-libs/pull/35) [`ae449da`](https://github.com/1024pix/pix-ui-libs/commit/ae449da87441622c276d0befc61fd56d9fa67186) - Supprime la dépendance à `tracked-toolbox` dans le composant textarea

## 0.2.2

### Patch Changes

- [#17](https://github.com/1024pix/pix-ui-libs/pull/17) [`588f828`](https://github.com/1024pix/pix-ui-libs/commit/588f8284a8343feec25db404e1aa05fb122d4fa1) - Corriger le changelog pour prendre en compte le nouveau formattage de changelog

## 0.2.1

### Patch Changes

- [#15](https://github.com/1024pix/pix-ui-libs/pull/15) [`9bc2405`](https://github.com/1024pix/pix-ui-libs/commit/9bc24058601d3bbe67f852afe45d990e5cac840b) Thanks [@bpetetot](https://github.com/bpetetot)! - Setup release and changelog

## 0.2.0

### Minor Changes

- [#13](https://github.com/1024pix/pix-ui-libs/pull/13) Ajouter semantic-release

## 0.1.1

### Patch Changes

- [TECH] Exporter tous les CSS des composants depuis un fichier by @bpetetot in #11
- [TECH] Corriger les styles et exports by @bpetetot in #12
- [TECH] allow other browser for test by @lionelB in #9

## 0.1.0

### Minor Changes

- [TECH] Initialize Nebulix with Pix UI 62.0.0 by @bpetetot in #3
- [TECH] Migrer les tests by @bpetetot in #4
- [TECH] Configurer les linters by @bpetetot in #5
- tech: add ci with pnpm by @lionelB in #6
- [TECH] Edit package.json files and add readme for nebulix-ember by @dianeCdrPix in #7
- [TECH] Configuration de la publication by @bpetetot in #8
- [TECH] Setup npm publication by @bpetetot in #10
