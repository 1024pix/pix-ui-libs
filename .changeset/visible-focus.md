---
"@1024pix/nebulix-ember": minor
---

Make the keyboard focus visible, and follow the text size chosen in the browser (RGAA 5, criteria 3.3, 10.5 and 13.18)

- PixCheckbox, PixRadioButton : Outline the focused input, even when it is disabled
- PixButton, PixButtonLink, PixButtonUpload : Outline the focused button for the `tertiary` and `tertiary-white` variants, and for every variant when it is disabled
- PixIconButton : Outline the focused button when it is disabled
- PixNavigation : Outline the focused mobile menu button, and the focused `tertiary` buttons of the footer
- PixSelect, PixFilterableAndSearchableSelect : Outline the focused option
- The root font size is now `100%` instead of `16px`: nothing changes unless the user changed the text size of their browser
