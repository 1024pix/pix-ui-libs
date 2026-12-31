import { warn } from '@ember/debug';
import { concat, hash } from '@ember/helper';
import { action } from '@ember/object';
import { service } from '@ember/service';
import Component from '@glimmer/component';

const TYPE_SUCCESS = 'success';
const TYPE_ERROR = 'error';
const TYPE_INFORMATION = 'information';
const TYPE_WARNING = 'warning';

import PixIconButton from '../actions/pix-icon-button.gjs';
import PixIcon from '../graphics/pix-icon.gjs';

/**
 * @typedef {object} PixToastNotification
 * @property {string} message - Texte de la notification.
 * @property {'success' | 'error' | 'information' | 'warning'} type - Nature de la notification, qui détermine ses couleurs et son icône.
 */

/**
 * @typedef {object} PixToastTexts
 * @property {string} closeButton - Nom du bouton de fermeture, lu par les lecteurs d'écran. Obligatoire.
 */

/**
 * @typedef {object} PixToastArgs
 * @property {PixToastNotification} toast - Notification à afficher. Fournie par `PixToastContainer` à partir du service `pixToast`.
 * @property {PixToastTexts} texts - Textes du composant. Fournis par `PixToastContainer`. Obligatoire.
 */

/**
 * @typedef {object} PixToastSignature
 * @property {HTMLDivElement} Element
 * @property {PixToastArgs} Args
 * @property {{}} Blocks
 */

export default class PixToast extends Component {
  @service pixToast;

  get type() {
    const correctTypes = [TYPE_SUCCESS, TYPE_ERROR, TYPE_INFORMATION, TYPE_WARNING];
    warn('PixToast: you need to provide a type', correctTypes.includes(this.args.toast?.type), {
      id: 'pix-ui.toast.type.not-provided',
    });
    return this.args.toast?.type ?? 'success';
  }

  get role() {
    return this.type === TYPE_ERROR ? 'alert' : 'status';
  }

  get iconClass() {
    const classes = {
      [TYPE_INFORMATION]: 'info',
      [TYPE_SUCCESS]: 'checkCircle',
      [TYPE_WARNING]: 'warning',
      [TYPE_ERROR]: 'error',
    };
    return classes[this.type];
  }

  get closeButtonLabel() {
    const closeButton = this.args.texts?.closeButton;
    warn('PixToastContainer: @texts.closeButton is required for accessibility.', closeButton, {
      id: 'pix-ui.toast.texts.close-button.required',
    });
    return closeButton;
  }

  @action
  removeNotification(event) {
    event.preventDefault();
    event.stopPropagation();
    this.pixToast.removeNotification(this.args.toast);
  }

  <template>
    <div class="pix-toast {{concat 'pix-toast--' this.type}}" role={{this.role}} ...attributes>
      <div class="pix-toast__icon {{concat 'pix-toast__icon--' this.type}}">
        <PixIcon @name={{this.iconClass}} @ariaHidden={{true}} @plainIcon={{true}} />
      </div>
      <p class="pix-toast__content">
        {{@toast.message}}
      </p>
      <div class="pix-toast__close-button-container">
        <PixIconButton
          @texts={{hash ariaLabel=this.closeButtonLabel}}
          @iconName="close"
          @size="small"
          @triggerAction={{this.removeNotification}}
          class="{{concat 'pix-toast__close-button--' this.type}}"
        />
      </div>
    </div>
  </template>
}
