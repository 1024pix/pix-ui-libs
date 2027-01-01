---
"@1024pix/nebulix-ember": minor
---

Make PixSelect usable with a keyboard and a screen reader (RGAA 5, criteria 7.1, 11.9 and 12.8)

- PixSelect, PixFilterableAndSearchableSelect : The accessible name of the button is now its label followed by the selected value, or by the placeholder. Tests which look for the button by its exact name, such as `getByRole('button', { name: 'Language' })`, must be adapted: use `getByLabelText('Language')` or include the value
- PixSelect : Tab closes the list and moves the focus on, instead of being blocked. In a searchable list, it first goes from the button to the search field
- PixSelect : Add `@labelledBy` to name the field after an external label
- PixSelect : Announce that the button opens a list, and name the list after the label
- PixSelect : `aria-disabled` is now `"true"` or missing, instead of empty
- PixSelect, PixMultiSelect : Remove an `aria-hidden` attribute which was never applied
