---
"@1024pix/nebulix-ember": major
---

**Breaking changes**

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
