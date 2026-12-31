import { warn } from '@ember/debug';
import { service } from '@ember/service';
import Component from '@glimmer/component';

import { APP_LAYOUT_VARIANTS } from '../../helpers/variants.js';
import onWindowResize from '../../modifiers/on-window-resize.js';

/**
 * @typedef {object} PixAppLayoutTexts
 * @property {string} skipToContent - Libellé du lien d'évitement vers le contenu. Obligatoire.
 * @property {string} skipToFooter - Libellé du lien d'évitement vers le pied de page. Obligatoire, sauf sans pied de page.
 */

/**
 * @typedef {object} PixAppLayoutArgs
 * @property {PixAppLayoutTexts} texts - Textes affichés par le composant. À fournir par l'application consommatrice, dans la langue de son choix. Obligatoire.
 * @property {'primary' | 'orga' | 'certif' | 'admin' | 'modulix' | 'primary-light'} [variant] - Application à laquelle la mise en page appartient, qui détermine ses couleurs. Par défaut : `primary`. La valeur `admin` active le bouton de repli de la navigation.
 * @property {boolean} [hideNavBar] - Masque la navigation et centre le contenu, sur 73rem de large au plus.
 * @property {boolean} [hideHeader] - N'affiche pas l'en-tête.
 * @property {boolean} [hideFooter] - Masque le pied de page.
 * @property {boolean} [isFullWidth] - Étend le contenu sur toute la largeur disponible, sans marge intérieure.
 */

/**
 * @typedef {object} PixAppLayoutSignature
 * @property {HTMLDivElement} Element
 * @property {PixAppLayoutArgs} Args
 * @property {{ banner: [], navigation: [], header: [], main: [], footer: [] }} Blocks
 */

export default class PixAppLayout extends Component {
  @service shrinkNavigationService;

  constructor(...args) {
    super(...args);
    warn(
      'PixAppLayout: @texts.skipToContent is required for accessibility.',
      this.args.texts?.skipToContent,
      {
        id: 'pix-ui.pix-app-layout.texts.skip-to-content.required',
      },
    );
  }

  get skipToFooterText() {
    const text = this.args.texts?.skipToFooter;
    warn('PixAppLayout: @texts.skipToFooter is required for accessibility.', text, {
      id: 'pix-ui.pix-app-layout.texts.skip-to-footer.required',
    });

    return text;
  }

  #computeMarginTopElement(entries) {
    for (const entry of entries) {
      if (entry.target.id === 'pix-layout-banner-container') {
        const baseFontRemRatio = Number(
          getComputedStyle(document.querySelector('html')).fontSize.match(/\d+(\.\d+)?/)[0],
        );
        const bannerHeight = entry.target.getBoundingClientRect().height;
        const top = bannerHeight / baseFontRemRatio;

        const layoutElement = document.querySelector('.pix-app-layout');
        layoutElement?.style.setProperty('--pix-app-layout-top', `${top}rem`);
      }
    }
  }

  handleMarginContainerNavigation = (element) => {
    setTimeout(() => {
      this.#computeMarginTopElement(element);
    }, 0);
  };

  get variant() {
    const value = this.args.variant ?? 'primary';
    warn(
      `PixAppLayout: @variant "${value}" should be ${APP_LAYOUT_VARIANTS.join(', ')}`,
      APP_LAYOUT_VARIANTS.includes(value),
      {
        id: 'pix-ui.pix-app-layout.variant.not-valid',
      },
    );

    if (this.args.variant === 'admin') {
      this.shrinkNavigationService.displayShrunkNavigationButton();
    }

    return value;
  }

  get classNames() {
    const cssClassNames = ['pix-app-layout', `pix-app-layout--${this.variant}`];

    if (this.args.isFullWidth) {
      cssClassNames.push('pix-app-layout--full-width');
    }

    if (this.args.hideFooter) {
      cssClassNames.push('pix-app-layout--without-footer');
    }

    if (this.args.hideNavBar) {
      cssClassNames.push('pix-app-layout--without-navigation');
    }

    return cssClassNames.join(' ');
  }

  <template>
    <div class={{this.classNames}} ...attributes>
      <div class="pix-app-layout__skip-links">
        {{#if @texts.skipToContent}}
          <a class="pix-app-layout__skip-link" href="#main">{{@texts.skipToContent}}</a>
        {{/if}}
        {{#if (has-block "footer")}}
          {{#unless @hideFooter}}
            {{#if this.skipToFooterText}}
              <a class="pix-app-layout__skip-link" href="#footer">{{this.skipToFooterText}}</a>
            {{/if}}
          {{/unless}}
        {{/if}}
      </div>
      <section
        class="pix-app-layout__banner"
        id="pix-layout-banner-container"
        {{onWindowResize this.handleMarginContainerNavigation}}
      >
        {{yield to="banner"}}
      </section>
      {{#if (has-block "navigation")}}
        <aside class="pix-app-layout__navigation">{{yield to="navigation"}}</aside>
      {{/if}}
      {{#if (has-block "header")}}
        {{#unless @hideHeader}}
          <header class="pix-app-layout__header">{{yield to="header"}}</header>
        {{/unless}}
      {{/if}}
      <main id="main" class="pix-app-layout__main">{{yield to="main"}}</main>
      {{#if (has-block "footer")}}
        <footer id="footer" class="pix-app-layout__footer">{{yield to="footer"}}</footer>
      {{/if}}
    </div>
  </template>
}
