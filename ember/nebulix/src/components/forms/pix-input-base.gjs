import { guidFor } from '@ember/object/internals';
import Component from '@glimmer/component';

/**
 * Arguments communs aux champs de saisie qui héritent de `PixInputBase`.
 *
 * @typedef {object} PixInputBaseArgs
 * @property {string} [id] - Identifiant du champ. Généré automatiquement s'il n'est pas fourni.
 * @property {'default' | 'error' | 'success'} [validationStatus] - État de validation du champ. Par défaut : `default`.
 * @property {string} [errorMessage] - Message affiché sous le champ lorsque `validationStatus` vaut `error`.
 * @property {string} [describedBy] - Identifiants des éléments qui décrivent le champ, séparés par des espaces. S'ajoutent au lien vers le message d'erreur, alors qu'un attribut `aria-describedby` le remplacerait.
 * @property {boolean} [inlineLabel] - Place le libellé sur la même ligne que le champ.
 * @property {boolean} [isFullWidth] - Étend le champ à toute la largeur disponible.
 */

export default class PixInputBase extends Component {
  prefix;
  inputValidationError;

  constructor() {
    super(...arguments);

    this.prefix = 'pix-input-base';
    this.inputValidationError = {
      default: '',
      error: 'pix-input-base--error',
      success: 'pix-input-base--success',
    };
  }

  get id() {
    if (this.args.id) return this.args.id;
    return this.prefix + '-' + guidFor(this);
  }

  get validationStatusClassName() {
    return this.inputValidationError[this.args.validationStatus] || '';
  }

  get errorId() {
    return `${this.id}-error`;
  }

  get ariaDescribedBy() {
    const ids = [this.args.describedBy, this.hasErrorMessage && this.errorId];
    return ids.filter(Boolean).join(' ') || null;
  }

  get ariaInvalid() {
    return this.hasError ? 'true' : null;
  }

  get rootClassNames() {
    const classNames = ['pix-input'];
    if (this.args.inlineLabel) {
      classNames.push('pix-input--inline');
    }

    if (this.args.isFullWidth) {
      classNames.push('pix-input--full-width');
    }

    return classNames.join(' ');
  }

  get hasError() {
    return this.args.validationStatus === 'error';
  }

  get hasErrorMessage() {
    return this.hasError && !!this.args.errorMessage;
  }

  get hasSuccess() {
    return this.args.validationStatus === 'success';
  }
}
