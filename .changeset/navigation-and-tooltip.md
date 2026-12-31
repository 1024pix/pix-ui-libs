---
"@1024pix/nebulix-ember": major
---

Improve navigation, tooltips and small screens (RGAA 5, criteria 1.2, 3.2, 7.1, 7.3, 9.2, 10.2, 10.11, 10.13, 12.6 and 12.7)

**Breaking changes**

- PixStepper : `@texts.completedStep` is required next to `@texts.ariaLabel`, unless `@hideValidationCheck` is set. Screen readers read it on completed steps
- PixBreadcrumb : `@texts.ariaLabel` is required to name the navigation
- PixGauge : The role is now `meter` instead of `progressbar`. Tests which look for it with `getByRole('progressbar')` must be adapted

Without these texts, a warning is displayed in development.

```hbs
{{! Before }}
<PixStepper @steps={{this.steps}} @currentStep={{2}} @texts={{hash ariaLabel=(t "progress")}} />
<PixBreadcrumb @links={{this.links}} />

{{! After }}
<PixStepper
  @steps={{this.steps}}
  @currentStep={{2}}
  @texts={{hash ariaLabel=(t "progress") completedStep=(t "completed-step")}}
/>
<PixBreadcrumb @links={{this.links}} @texts={{hash ariaLabel=(t "breadcrumb")}} />
```

**Other changes**

- PixAppLayout : Add a `:header` block, rendered in a `<header>` outside of `<main>`, and `@hideHeader`
- PixNavigation : Keep the keyboard focus in the opened mobile menu, and give it back to its button when an entry closes the menu
- PixNavigation : Improve the contrast of the hovered and focused footer buttons
- PixTooltip : Display the tooltip when its own trigger is focused, allow to hover it and to hide it with the escape key
- PixTooltip : No longer add a tab stop when the trigger already contains a focusable element. `@isTriggerElementFocusable` is not needed anymore in that case
- PixTooltip, PixToast : Never exceed the width of the screen
- PixPagination : Display the page size on small screens too, except in the condensed version
- PixButton, PixButtonLink : Wrap long labels on small screens
- PixIconButton : Extend the clickable area of the `xsmall` size to 24px
