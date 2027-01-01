---
"@1024pix/nebulix-ember": minor
---

Link form errors to their field for screen readers (RGAA 5, criteria 7.1, 11.10, 11.11 and 11.14)

- PixInput, PixInputPassword, PixCode : The id of the error message is now unique to each field (`<id>-error`), instead of shared by every field in error
- PixInput, PixInputPassword, PixCode, PixTextarea : Set `aria-invalid="true"` on fields in error, and no longer render `aria-required="false"`
- PixInput, PixInputPassword, PixCode, PixTextarea, PixSelect : Add `@describedBy` to describe the field without losing the link to its error message, which an `aria-describedby` attribute replaces
- PixTextarea : Link the error message and the character counter to the field with `aria-describedby`. The error message is no longer a `<label>`, so it is not part of the name of the field anymore
- PixSelect, PixFilterableAndSearchableSelect : Link the error message to the button
- PixCheckbox : `aria-invalid` now depends on `@state="error"`, and not on the presence of `@texts.stateError`
- PixInputCode : Use `1` as the example for numbers, since `0` is refused
- PixLabel, PixLabelWrapped : Warn when `@requiredLabel` is `true` instead of a text
