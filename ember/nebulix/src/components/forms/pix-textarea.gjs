import { guidFor } from '@ember/object/internals';
import Component from '@glimmer/component';
import { tracked } from '@glimmer/tracking';
import { modifier } from 'ember-modifier';

import PixLabel from './pix-label.gjs';

/**
 * @typedef {object} PixTextareaArgs
 * @property {string} [id] - Identifiant du champ. Généré automatiquement s'il n'est pas fourni.
 * @property {string} [value] - Valeur initiale du champ.
 * @property {number} [maxlength] - Nombre maximum de caractères autorisés. Affiche également un compteur sous le champ.
 * @property {'small' | 'default' | 'large'} [size] - Taille du libellé. Par défaut : `default`.
 * @property {string} [requiredLabel] - Rend le champ obligatoire et affiche un astérisque, dont ce texte est l'infobulle.
 * @property {string} [subLabel] - Complément d'information affiché sous le libellé.
 * @property {boolean} [screenReaderOnly] - Masque le libellé visuellement, tout en le laissant lisible par les lecteurs d'écran.
 * @property {boolean} [inlineLabel] - Place le libellé sur la même ligne que le champ.
 * @property {string} [errorMessage] - Message d'erreur affiché sous le champ. Sa présence applique le style d'erreur.
 * @property {string} [describedBy] - Identifiants des éléments qui décrivent le champ, séparés par des espaces. S'ajoutent au lien vers le message d'erreur, alors qu'un attribut `aria-describedby` le remplacerait.
 */

/**
 * @typedef {object} PixTextareaSignature
 * @property {HTMLTextAreaElement} Element
 * @property {PixTextareaArgs} Args
 * @property {{ label: [] }} Blocks
 */

export default class PixTextarea extends Component {
  @tracked textLengthIndicator = this.args.value ? this.args.value.length : 0;

  get id() {
    if (this.args.id) return this.args.id;
    return 'textarea-' + guidFor(this);
  }

  get errorId() {
    return `${this.id}-error`;
  }

  get lengthIndicatorId() {
    return `${this.id}-length`;
  }

  get ariaDescribedBy() {
    const ids = [
      this.args.describedBy,
      this.args.maxlength && this.lengthIndicatorId,
      this.args.errorMessage && this.errorId,
    ];
    return ids.filter(Boolean).join(' ') || null;
  }

  get remainingCharacters() {
    if (!this.args.maxlength) return undefined;
    return Number(this.args.maxlength) - this.textLengthIndicator;
  }

  updateTextLength = (length) => {
    this.textLengthIndicator = length;
  };

  <template>
    <div class="pix-textarea {{if @inlineLabel ' pix-textarea--inline'}}">
      {{#if (has-block "label")}}
        <PixLabel
          @for={{this.id}}
          @requiredLabel={{@requiredLabel}}
          @subLabel={{@subLabel}}
          @size={{@size}}
          @screenReaderOnly={{@screenReaderOnly}}
          @inlineLabel={{@inlineLabel}}
        >
          {{yield to="label"}}
        </PixLabel>
      {{/if}}

      <div class="pix-textarea__container">
        <textarea
          id={{this.id}}
          value={{@value}}
          maxlength={{if @maxlength @maxlength}}
          aria-required={{if @requiredLabel "true"}}
          required={{if @requiredLabel true false}}
          aria-invalid={{if @errorMessage "true"}}
          aria-describedby={{this.ariaDescribedBy}}
          class="pix-textarea-container__input {{if @errorMessage 'pix-textarea--error'}}"
          {{trackTextLength this.updateTextLength @value}}
          ...attributes
        ></textarea>

        {{#if @maxlength}}
          {{! prettier-ignore }}
          <p id={{this.lengthIndicatorId}} class="pix-textarea-container__text-length-indicator">{{this.textLengthIndicator}} / {{@maxlength}}</p>
        {{/if}}

        {{#if @errorMessage}}
          <p id={{this.errorId}} class="pix-textarea-container__error-message">{{@errorMessage}}</p>
        {{/if}}
      </div>

    </div>
  </template>
}

const trackTextLength = modifier((element, [onChange, value]) => {
  void value;
  const sync = () => onChange(element.value.length);
  const syncLater = () => queueMicrotask(sync);

  syncLater();

  element.addEventListener('input', sync);
  element.form?.addEventListener('reset', syncLater);

  return () => {
    element.removeEventListener('input', sync);
    element.form?.removeEventListener('reset', syncLater);
  };
});
