import { array } from '@ember/helper';
import { on } from '@ember/modifier';
import { action } from '@ember/object';
import { LinkTo } from '@ember/routing';
import { service } from '@ember/service';
import Component from '@glimmer/component';
import { tracked } from '@glimmer/tracking';

import onEscapeAction from '../../modifiers/on-escape-action.js';
import PixIcon from '../graphics/pix-icon.gjs';

/**
 * @typedef {object} PixNavigationButtonArgs
 * @property {string} [route] - Nom de la route Ember vers laquelle naviguer. L'entrée est mise en avant lorsque cette route est celle affichée.
 * @property {unknown} [model] - Modèle transmis à cette route.
 * @property {object} [query] - Paramètres de requête ajoutés à l'URL.
 * @property {string} [target] - Avec `_blank`, ouvre le lien dans un nouvel onglet et le signale par une icône.
 * @property {string} [icon] - Nom d'une icône affichée avant le libellé. Requis pour que l'entrée reste identifiable une fois la navigation repliée.
 * @property {boolean} [iconPlain] - Affiche l'icône dans sa variante pleine. Par défaut, seules l'entrée de la route affichée et une étape accessible survolée l'utilisent.
 * @property {boolean} [iconOnly] - N'affiche que l'icône et place le libellé dans une infobulle, même si la navigation n'est pas repliée. Sur mobile, le menu ouvert affiche toujours les libellés.
 * @property {'past' | 'current' | 'upcoming'} [step] - Position de l'entrée dans un parcours par étapes. `current` ajoute `aria-current="step"`, `upcoming` désactive le lien. Mise en forme avec la variante `primary-light` de `PixAppLayout`.
 */

/**
 * @typedef {object} PixNavigationButtonSignature
 * @property {HTMLAnchorElement} Element
 * @property {PixNavigationButtonArgs} Args
 * @property {{ default: [] }} Blocks
 */

export default class PixNavigationButton extends Component {
  defaultParams = {};
  defaultModel = [];
  @service router;
  @service shrinkNavigationService;

  @tracked isHoveredOrFocused = false;

  get isActiveRoute() {
    return this.args.route === this.router.currentRouteName;
  }

  get isLinkOpenInANewWindow() {
    return this.args?.target === '_blank';
  }

  get displayTooltip() {
    return this.isHoveredOrFocused && (this.shrinkNavigationService.isShrunk || this.args.iconOnly);
  }

  get classNames() {
    const classes = ['pix-navigation-button'];

    if (this.shrinkNavigationService.isShrunk) {
      classes.push('pix-navigation-button--shrunk');
    }

    if (this.args.iconOnly) {
      classes.push('pix-navigation-button--icon-only');
    }

    if (this.args.step) {
      classes.push(`pix-navigation-button--step-${this.args.step}`);
    }

    return classes.join(' ');
  }

  get isUpcomingStep() {
    return this.args.step === 'upcoming';
  }

  get isRouteLink() {
    return this.args.route && !this.isUpcomingStep;
  }

  get ariaCurrent() {
    if (this.args.step) {
      return this.args.step === 'current' ? 'step' : undefined;
    }

    if (!this.args.route || !this.router.currentRouteName) {
      return undefined;
    }

    const models = this.args.model ? [this.args.model] : [];
    const queryParams = this.args.query ?? {};
    if (!this.router.isActive(this.args.route, ...models, { queryParams })) {
      return undefined;
    }

    // The entry of a parent route is highlighted too, but is not the page itself.
    return this.isActiveRoute ? 'page' : 'true';
  }

  get plainIcon() {
    const isReachableStep = this.args.step && !this.isUpcomingStep;
    return (
      this.args.iconPlain ?? (this.isActiveRoute || (isReachableStep && this.isHoveredOrFocused))
    );
  }

  @action
  showTooltip() {
    this.isHoveredOrFocused = true;
  }

  @action
  hideTooltip() {
    this.isHoveredOrFocused = false;
  }

  @action
  hideTooltipUnlessFocused(event) {
    if (!event.currentTarget.contains(document.activeElement)) {
      this.hideTooltip();
    }
  }

  <template>
    <div
      class="pix-navigation-button-container"
      {{on "mouseenter" this.showTooltip}}
      {{on "mouseleave" this.hideTooltipUnlessFocused}}
      {{on "focusin" this.showTooltip}}
      {{on "focusout" this.hideTooltip}}
      {{onEscapeAction this.hideTooltip}}
    >
      {{#if this.isRouteLink}}
        <LinkTo
          @route={{@route}}
          @models={{if @model (array @model) this.defaultModel}}
          @query={{if @query @query this.defaultParams}}
          class={{this.classNames}}
          target={{if this.isLinkOpenInANewWindow "_blank"}}
          aria-current={{this.ariaCurrent}}
          ...attributes
        >
          {{#if @icon}}
            <PixIcon
              class="pix-navigation-button__icon"
              @ariaHidden={{true}}
              @name={{@icon}}
              @plainIcon={{this.plainIcon}}
            />
          {{/if}}
          <span class="pix-navigation-button__label">
            {{yield}}
            {{#if this.isLinkOpenInANewWindow}}
              <PixIcon
                class="pix-navigation-button__external-icon"
                @ariaHidden={{true}}
                @name="openNew"
              />
            {{/if}}
          </span>
        </LinkTo>
      {{else}}
        {{! template-lint-disable link-href-attributes }}
        <a
          class={{this.classNames}}
          target={{if this.isLinkOpenInANewWindow "_blank"}}
          aria-current={{this.ariaCurrent}}
          role={{if this.isUpcomingStep "link"}}
          aria-disabled={{if this.isUpcomingStep "true"}}
          tabindex={{if this.isUpcomingStep "0"}}
          ...attributes
        >
          {{#if @icon}}
            <PixIcon
              class="pix-navigation-button__icon"
              @ariaHidden={{true}}
              @name={{@icon}}
              @plainIcon={{this.plainIcon}}
            />
          {{/if}}
          <span class="pix-navigation-button__label">
            {{yield}}
            {{#if this.isLinkOpenInANewWindow}}
              <PixIcon
                class="pix-navigation-button__external-icon"
                @ariaHidden={{true}}
                @name="openNew"
              />
            {{/if}}
          </span>
        </a>
      {{/if}}
      {{#if this.displayTooltip}}
        {{! The link already contains this label, hence aria-hidden. }}
        <span class="pix-navigation-button__tooltip" aria-hidden="true">
          {{yield}}
          {{#if this.isLinkOpenInANewWindow}}
            <PixIcon
              class="pix-navigation-button__external-icon"
              @ariaHidden={{true}}
              @name="openNew"
            />
          {{/if}}
        </span>
      {{/if}}
    </div>
  </template>
}
