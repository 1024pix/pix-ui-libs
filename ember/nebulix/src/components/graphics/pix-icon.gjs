import { warn } from '@ember/debug';
import { uniqueId } from '@ember/helper';
import Component from '@glimmer/component';
import { modifier } from 'ember-modifier';

import { ICONS } from '../../helpers/icons.js';

/**
 * The name can come from an attribute, which the component does not know: hence
 * the modifier, to look at the rendered element.
 */
const warnWhenUnnamed = modifier((element, [name, title, ariaHidden]) => {
  const isHidden = ariaHidden || element.getAttribute('aria-hidden') === 'true';
  const isNamed =
    title || element.getAttribute('aria-label') || element.getAttribute('aria-labelledby');

  warn(
    `PixIcon: icon "${name}" has no accessible name, use @ariaHidden={{true}} if it is decorative or @title if it is meaningful`,
    Boolean(isHidden || isNamed),
    {
      id: 'pix-ui.icon.accessible-name.not-defined',
    },
  );
});

/**
 * @typedef {object} PixIconArgs
 * @property {string} name - Nom de l'icône, tel qu'il figure dans la galerie des icônes. Obligatoire.
 * @property {boolean} [plainIcon] - Affiche la variante pleine de l'icône, quand elle existe.
 * @property {string} [title] - Description de l'icône, lue par les lecteurs d'écran. À renseigner lorsque l'icône porte une information qu'aucun texte voisin ne donne.
 * @property {boolean} [ariaHidden] - Masque l'icône aux lecteurs d'écran. À poser sur toute icône purement décorative.
 * @property {string} [alternativeText] - Déprécié : utiliser `title`.
 */

/**
 * @typedef {object} PixIconSignature
 * @property {SVGSVGElement} Element
 * @property {PixIconArgs} Args
 * @property {{}} Blocks
 */

export default class PixIcon extends Component {
  get title() {
    warn('PixIcon: @alternativeText is deprecated use @title instead', !this.args.alternativeText, {
      id: 'pix-ui.icon.alternativeText.deprecated',
    });

    return this.args.title || this.args.alternativeText || null;
  }

  get ariaHidden() {
    warn(
      'PixIcon: @ariaHidden must be a boolean, default undefined',
      [true, false, null, undefined].includes(this.args.ariaHidden),
      {
        id: 'pix-ui.icon.aria-hidden.not-boolean',
      },
    );
    return this.args.ariaHidden ? 'true' : undefined;
  }

  get iconName() {
    warn(
      `PixIcon: @name "${this.args.name}" is not one of these : ${Object.keys(ICONS).join(' | ')}`,
      Object.keys(ICONS).includes(this.args.name),
      {
        id: 'pix-ui.icon.not-valid',
      },
    );

    warn(
      'PixIcon: @plainIcon must be a boolean, default undefined',
      [true, false, undefined, null].includes(this.args.plainIcon),
      {
        id: 'pix-ui.icon.plan-icon.not-boolean',
      },
    );

    const icon = ICONS[this.args.name];

    if (!icon) return null;

    return this.args.plainIcon && Boolean(icon.plainIcon) ? icon.plainIcon : icon.default;
  }

  <template>
    {{#let (uniqueId) as |titleId|}}
      <svg
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden={{this.ariaHidden}}
        role="img"
        class="pix-icon"
        aria-describedby={{if this.title titleId}}
        {{warnWhenUnnamed @name this.title @ariaHidden}}
        ...attributes
      >
        {{#if this.title}}
          <title id={{titleId}}>{{this.title}}</title>
        {{/if}}
        <use href="/@1024pix/nebulix-ember/svg/pix-sprite.svg#{{this.iconName}}" />
      </svg>
    {{/let}}
  </template>
}
