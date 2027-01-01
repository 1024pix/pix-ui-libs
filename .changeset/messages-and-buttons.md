---
"@1024pix/nebulix-ember": major
---

Announce messages and buttons properly to screen readers (RGAA 5, criteria 7.1, 7.5, 8.3 and 11.8)

**Breaking changes**

- PixModal, PixSidePanel : `@texts.closeButton` is required to name the close button, which is no longer named "Fermer" by default
- PixBannerAlert : `@texts.closeButton` is required along with `@canCloseBanner`, for the same reason
- PixInputPassword : `@texts.showPassword` and `@texts.hidePassword` are required to name the visibility button, which no longer has French names by default
- PixInputCode : `@texts` replaces `@legend`, `@ariaLabel` and `@explanationOfUse`. All three are required: how to fill in the code is no longer explained in French by default

Without these texts, screen readers announce buttons without a name and no explanation, and a warning is displayed in development. PixInputCode still throws an error without `legend` or `ariaLabel`.

```hbs
{{! Before }}
<PixModal @title={{this.title}} />
<PixSidePanel @title={{this.title}} />
<PixBannerAlert @canCloseBanner={{true}} />
<PixInputPassword @id="password" />
<PixInputCode
  @legend={{t "legend"}}
  @ariaLabel={{t "digit"}}
  @explanationOfUse={{t "code-explanation"}}
/>

{{! After }}
<PixModal @title={{this.title}} @texts={{hash closeButton=(t "close")}} />
<PixSidePanel @title={{this.title}} @texts={{hash closeButton=(t "close")}} />
<PixBannerAlert @canCloseBanner={{true}} @texts={{hash closeButton=(t "close")}} />
<PixInputPassword
  @id="password"
  @texts={{hash showPassword=(t "show-password") hidePassword=(t "hide-password")}}
/>
<PixInputCode
  @texts={{hash
    legend=(t "legend")
    ariaLabel=(t "digit")
    explanationOfUse=(t "code-explanation")
  }}
/>
```

**Other changes**

- PixNotificationAlert : Render `role="alert"` for errors and `role="status"` for the other types. A `role` attribute still takes precedence
- PixToast, PixBannerAlert : Only errors keep `role="alert"`, the other types now have `role="status"`. Tests which look for them with `getByRole('alert')` must be adapted
- PixIcon : Warn in development when an icon is neither hidden (`@ariaHidden`, `aria-hidden`) nor named (`@title`, `aria-label`, `aria-labelledby`). What is rendered does not change
- PixButton : Keep its name while loading, and set `aria-busy`
- PixButton : A disabled or loading submit button no longer submits its form
- PixButtonLink : A disabled link with `@href` can no longer be followed. `aria-disabled` is only rendered when the link is disabled
