import { warn } from '@ember/debug';
import { hash } from '@ember/helper';
import { on } from '@ember/modifier';
import { action } from '@ember/object';
import { guidFor } from '@ember/object/internals';
import { service } from '@ember/service';
import Component from '@glimmer/component';
import { tracked } from '@glimmer/tracking';

import onEscapeAction from '../../modifiers/on-escape-action.js';
import PixButton from '../actions/pix-button.gjs';
import PixIconButton from '../actions/pix-icon-button.gjs';

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]',
].join();

function isReachableWithTab(element) {
  return (
    element.tabIndex >= 0 &&
    element.getClientRects().length > 0 &&
    getComputedStyle(element).visibility === 'visible' &&
    !element.closest('[inert]')
  );
}

/**
 * @typedef {object} PixNavigationTexts
 * @property {string} openMenu - Nom du bouton qui ouvre le menu sur mobile, lu par les lecteurs d'écran. Obligatoire.
 * @property {string} closeMenu - Nom de ce même bouton une fois le menu ouvert. Obligatoire.
 * @property {string} mainNavigation - Nom de la navigation, lu par les lecteurs d'écran. Obligatoire.
 * @property {string} expandNavigation - Nom du bouton de repli une fois la navigation réduite, lu par les lecteurs d'écran. Obligatoire.
 * @property {string} shrinkNavigation - Nom de ce même bouton avant réduction, lu par les lecteurs d'écran. Obligatoire.
 */

/**
 * @typedef {object} PixNavigationArgs
 * @property {PixNavigationTexts} texts - Textes affichés par le composant. À fournir par l'application consommatrice, dans la langue de son choix. Obligatoire.
 * @property {boolean} [displayShrunkNavigationButton] - Affiche ou masque le bouton de repli. Par défaut, il n'apparaît que si `PixAppLayout` a la variante `admin`.
 */

/**
 * @typedef {object} PixNavigationSignature
 * @property {HTMLElement} Element
 * @property {PixNavigationArgs} Args
 * @property {{ brand: [], navElements: [], footer: [] }} Blocks
 */

export default class PixNavigation extends Component {
  @service router;
  @service shrinkNavigationService;

  constructor(...args) {
    super(...args);
    this._navigationId = 'navigation-' + guidFor(this);
    warn(
      'PixNavigation: @texts.openMenu and @texts.closeMenu are required',
      this.args.texts?.openMenu && this.args.texts?.closeMenu,
      {
        id: 'pix-navigation.open-close-menu.required',
      },
    );
    warn(
      'PixNavigation: @texts.mainNavigation attribute is required for accessibility.',
      this.args.texts?.mainNavigation,
      {
        id: 'pix-ui.stepper-component.texts.mainNavigation.required',
      },
    );
    warn(
      'PixNavigation: @texts.expandNavigation and @texts.shrinkNavigation attributes are required for accessibility.',
      this.args.texts?.expandNavigation && this.args.texts?.shrinkNavigation,
      {
        id: 'pix-ui.stepper-component.texts.shrink-expand-navigation.required',
      },
    );
  }

  @tracked
  navigationMenuOpened = false;

  @action
  toggleNavigationMenu() {
    this.navigationMenuOpened = !this.navigationMenuOpened;

    if (this.navigationMenuOpened) {
      this.router.on('routeDidChange', this.closeNavigation);
    } else {
      this.router.off('routeDidChange', this.closeNavigation);
    }
  }

  @action
  closeNavigation(event) {
    const disabledElement = event?.srcElement?.closest('[aria-disabled=true]');

    if (!disabledElement && this.navigationMenuOpened) {
      this.focusMenuButtonWhenLeavingMenu();
      this.navigationMenuOpened = false;
      this.router.off('routeDidChange', this.closeNavigation);
    }
  }

  // The focused entry is about to be hidden, unless the focus already moved to the page.
  focusMenuButtonWhenLeavingMenu() {
    const isFocusInMenu = [this.navigationId, this.footerId].some((id) =>
      document.getElementById(id)?.contains(document.activeElement),
    );

    if (isFocusInMenu) {
      document.getElementById(this.menuButtonId).focus({ preventScroll: true });
    }
  }

  @action
  keepFocusInOpenedMenu(event) {
    if (event.key !== 'Tab' || !this.navigationMenuOpened || event.defaultPrevented) return;

    // The menu can stay opened while the window grows: it no longer covers the page then.
    const menuButton = document.getElementById(this.menuButtonId);
    if (!isReachableWithTab(menuButton)) return;

    const elements = [...event.currentTarget.querySelectorAll(FOCUSABLE_SELECTOR)].filter(
      isReachableWithTab,
    );
    const [leavingElement, nextElement] = event.shiftKey
      ? [elements.at(0), elements.at(-1)]
      : [elements.at(-1), elements.at(0)];

    if (document.activeElement === leavingElement) {
      event.preventDefault();
      nextElement.focus();
    }
  }

  @action
  closeNavigationOnEscape(event) {
    // The key may already have closed an element of the menu, such as PixStructureSwitcher.
    if (!this.navigationMenuOpened || event.defaultPrevented) return;

    this.toggleNavigationMenu();
    document.getElementById(this.menuButtonId).focus();
  }

  @action
  shrinkNavigation() {
    this.shrinkNavigationService.shrinkNavigation();
  }

  get shrunkNavigationIcon() {
    return this.shrinkNavigationService.isShrunk ? 'arrowMenuOpen' : 'arrowMenuClose';
  }

  get shrunkNavigationAriaLabel() {
    return this.shrinkNavigationService.isShrunk
      ? this.args.texts?.expandNavigation
      : this.args.texts?.shrinkNavigation;
  }

  get menuLabel() {
    return this.navigationMenuOpened ? this.args.texts?.closeMenu : this.args.texts?.openMenu;
  }

  get navigationId() {
    return `${this._navigationId}-nav`;
  }

  get menuButtonId() {
    return `${this._navigationId}-menu-button`;
  }

  get footerId() {
    return `${this._navigationId}-footer`;
  }

  get displayCollapsedNavigationButton() {
    return (
      this.args.displayShrunkNavigationButton ?? this.shrinkNavigationService.canNavigationBeShrunk
    );
  }

  <template>
    <div
      ...attributes
      class="pix-navigation
        {{if this.navigationMenuOpened 'pix-navigation--opened'}}
        {{if this.shrinkNavigationService.isShrunk 'pix-navigation--shrunk'}}"
      {{onEscapeAction this.closeNavigationOnEscape}}
      {{on "keydown" this.keepFocusInOpenedMenu}}
    >
      <header class="pix-navigation__brand">{{yield to="brand"}}
        {{#if this.displayCollapsedNavigationButton}}
          <div class="pix-navigation__shrink-button-container">
            <PixIconButton
              class="pix-navigation__shrink-button"
              @iconName={{this.shrunkNavigationIcon}}
              @triggerAction={{this.shrinkNavigation}}
              @texts={{hash ariaLabel=this.shrunkNavigationAriaLabel}}
            />
          </div>
        {{/if}}
        <div class="pix-navigation__burger-menu"><PixButton
            id={{this.menuButtonId}}
            aria-controls="{{this.navigationId}} {{this.footerId}}"
            aria-expanded={{if this.navigationMenuOpened "true" "false"}}
            @iconBefore={{if this.navigationMenuOpened "close" "menu"}}
            @triggerAction={{this.toggleNavigationMenu}}
          >
            <span class="screen-reader-only">
              {{this.menuLabel}}
            </span>
          </PixButton>
        </div>
      </header>
      <nav
        class="pix-navigation__nav"
        {{on "click" this.closeNavigation}}
        aria-label={{@texts.mainNavigation}}
        id={{this.navigationId}}
      >
        {{yield to="navElements"}}
      </nav>
      <footer class="pix-navigation__footer" id={{this.footerId}}>{{yield to="footer"}}</footer>
    </div>
  </template>
}
