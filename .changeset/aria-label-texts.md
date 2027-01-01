---
"@1024pix/nebulix-ember": major
---

Group the labels read by screen readers in a required `@texts`, as in the other components (RGAA 5, criteria 7.1, 11.9 and 12.6)

**Breaking changes**

- PixIconButton : `@ariaLabel` is replaced by `@texts.ariaLabel`
- PixTabs : `@ariaLabel` is replaced by `@texts.ariaLabel`
- PixToastContainer : `@closeButtonAriaLabel` is replaced by `@texts.closeButton`
- PixTableColumn : `@ariaLabelDefaultSort`, `@ariaLabelSortAsc` and `@ariaLabelSortDesc` are replaced by `@texts.defaultSort`, `@texts.sortAsc` and `@texts.sortDesc`, required when `@onSort` is given

The previous arguments are not read anymore. Without these texts, a warning is displayed in development.

```hbs
{{! Before }}
<PixIconButton @iconName="edit" @ariaLabel={{t "edit"}} />
<PixTabs @ariaLabel={{t "tabs"}}>...</PixTabs>
<PixToastContainer @closeButtonAriaLabel={{t "close"}} />
<PixTableColumn
  @context={{context}}
  @onSort={{this.sort}}
  @ariaLabelDefaultSort={{t "sort.default"}}
  @ariaLabelSortAsc={{t "sort.asc"}}
  @ariaLabelSortDesc={{t "sort.desc"}}
/>

{{! After }}
<PixIconButton @iconName="edit" @texts={{hash ariaLabel=(t "edit")}} />
<PixTabs @texts={{hash ariaLabel=(t "tabs")}}>...</PixTabs>
<PixToastContainer @texts={{hash closeButton=(t "close")}} />
<PixTableColumn
  @context={{context}}
  @onSort={{this.sort}}
  @texts={{hash defaultSort=(t "sort.default") sortAsc=(t "sort.asc") sortDesc=(t "sort.desc")}}
/>
```
