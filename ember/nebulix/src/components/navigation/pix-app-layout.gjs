import { warn } from '@ember/debug';
import { service } from '@ember/service';
import Component from '@glimmer/component';

import { VARIANTS } from '../../helpers/variants.js';
import onWindowResize from '../../modifiers/on-window-resize.js';

/**
 * @typedef {object} PixAppLayoutArgs
 * @property {'primary' | 'orga' | 'certif' | 'admin' | 'modulix'} [variant] - Application à laquelle la mise en page appartient, qui détermine ses couleurs. Par défaut : `primary`. La valeur `admin` active le bouton de repli de la navigation.
 * @property {boolean} [hideNavBar] - Masque la navigation et centre le contenu, sur 73rem de large au plus.
 * @property {boolean} [hideFooter] - Masque le pied de page.
 * @property {boolean} [isFullWidth] - Étend le contenu sur toute la largeur disponible, sans marge intérieure.
 */

/**
 * @typedef {object} PixAppLayoutSignature
 * @property {HTMLDivElement} Element
 * @property {PixAppLayoutArgs} Args
 * @property {{ banner: [], navigation: [], main: [], footer: [] }} Blocks
 */

export default class PixAppLayout extends Component {
  @service shrinkNavigationService;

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
      `PixAppLayout: @variant "${value}" should be ${VARIANTS.join(', ')}`,
      VARIANTS.includes(value),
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
      <main class="pix-app-layout__main">{{yield to="main"}}</main>
      {{#if (has-block "footer")}}
        <footer class="pix-app-layout__footer">{{yield to="footer"}}</footer>
      {{/if}}
    </div>
  </template>
}
