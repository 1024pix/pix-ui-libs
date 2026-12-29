---
"@1024pix/nebulix-ember": patch
---

PixGauge :
Remove the invalid `viewBox` set on the default version, which raised an error in the browser console.
Warn when `@label` is missing instead of when it is defined.
Warn when `@reachedLevel` is not between 0 and 8 or `@maxLevel` is not between 1 and 8.
