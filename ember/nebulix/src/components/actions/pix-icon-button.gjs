import { warn } from '@ember/debug';
import { on } from '@ember/modifier';
import { action } from '@ember/object';
import Component from '@glimmer/component';

import PixIcon from '../graphics/pix-icon.gjs';

/**
 * @typedef {object} PixIconButtonTexts
 * @property {string} ariaLabel - Nom de l'action, lu par les lecteurs d'écran. Obligatoire : sans lui, le bouton n'a aucun libellé.
 */

/**
 * @typedef {object} PixIconButtonArgs
 * @property {string} iconName - Nom de l'icône affichée. Obligatoire.
 * @property {PixIconButtonTexts} texts - Textes du composant. À fournir par l'application consommatrice, dans la langue de son choix. Obligatoire.
 * @property {(event: MouseEvent) => unknown} [triggerAction] - Appelée au clic.
 * @property {'big' | 'small' | 'xsmall'} [size] - Diamètre du bouton. Par défaut : `big`.
 * @property {'secondary'} [variant] - Variante visuelle du bouton. Par défaut : bouton neutre sans bordure.
 * @property {boolean} [plainIcon] - Affiche l'icône dans sa variante pleine.
 * @property {boolean} [isDisabled] - Désactive le bouton.
 */

/**
 * @typedef {object} PixIconButtonSignature
 * @property {HTMLButtonElement} Element
 * @property {PixIconButtonArgs} Args
 * @property {{}} Blocks
 */

export default class PixIconButton extends Component {
  text = 'pix-icon-button';

  get size() {
    return this.args.size || 'big';
  }

  get color() {
    return this.args.color || 'light-grey';
  }

  get variant() {
    return this.args.variant;
  }

  get className() {
    const classNames = ['pix-icon-button', `pix-icon-button--${this.size}`];

    if (this.variant) {
      classNames.push(`pix-icon-button--${this.variant}`);
    }

    return classNames.join(' ');
  }

  get isDisabled() {
    warn(
      'PixIconButton: @isDisabled attribute should be a boolean.',
      [true, false, undefined, null].includes(this.args.isDisabled),
      {
        id: 'pix-ui.icon-button.is-disabled.not-boolean',
      },
    );

    return this.args.isDisabled ? 'true' : null;
  }

  get ariaLabel() {
    const ariaLabel = this.args.texts?.ariaLabel;
    warn('PixIconButton: @texts.ariaLabel is required for accessibility.', ariaLabel, {
      id: 'pix-ui.icon-button.texts.aria-label.required',
    });
    return ariaLabel;
  }

  @action
  triggerAction(params) {
    if (this.isDisabled) return;

    if (this.args.triggerAction) {
      this.args.triggerAction(params);
    }
  }

  <template>
    <button
      type="button"
      class={{this.className}}
      {{on "click" this.triggerAction}}
      aria-disabled="{{this.isDisabled}}"
      ...attributes
    >
      <span class="screen-reader-only">{{this.ariaLabel}}</span>
      <PixIcon
        class="pix-icon-button__icon pix-icon-button__icon--{{this.size}}"
        @ariaHidden={{true}}
        @name={{@iconName}}
        @plainIcon={{@plainIcon}}
      />
    </button>
  </template>
}
