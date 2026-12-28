---
"@1024pix/nebulix-ember": patch
---

The icon sprite and the icon map are now generated at build time, from one folder per icon.

No change for apps using `<PixIcon>`. The symbol ids of `pix-sprite.svg` are now the icon names: apps referencing the sprite directly must update the ids that differed (e.g. `#arrowDown` → `#arrowBottom`, `#closeCircle` → `#cancel`, `#heart` → `#favorite`), including their `_plain` variants.
