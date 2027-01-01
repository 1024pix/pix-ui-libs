import { warn } from '@ember/debug';
import { hash } from '@ember/helper';
import { action } from '@ember/object';
import { LinkTo } from '@ember/routing';
import Component from '@glimmer/component';
import { tracked } from '@glimmer/tracking';

import PixIconButton from '../actions/pix-icon-button.gjs';
import PixIcon from '../graphics/pix-icon.gjs';

const TYPE_INFO = 'information';
const TYPE_ERROR = 'error';
const TYPE_WARNING = 'warning';
const TYPE_ENVIRONMENT = 'environment';
const TYPE_COMMUNICATION = 'communication';
const TYPE_COMMUNICATION_ORGA = 'communication-orga';
const TYPE_COMMUNICATION_CERTIF = 'communication-certif';

const types = [
  TYPE_INFO,
  TYPE_ERROR,
  TYPE_WARNING,
  TYPE_ENVIRONMENT,
  TYPE_COMMUNICATION,
  TYPE_COMMUNICATION_ORGA,
  TYPE_COMMUNICATION_CERTIF,
];

const icons = {
  [TYPE_INFO]: 'info',
  [TYPE_ERROR]: 'error',
  [TYPE_WARNING]: 'warning',
  [TYPE_ENVIRONMENT]: 'displaySettings',
  [TYPE_COMMUNICATION]: 'campaign',
  [TYPE_COMMUNICATION_ORGA]: 'campaign',
  [TYPE_COMMUNICATION_CERTIF]: 'campaign',
};

/**
 * @typedef {object} PixBannerAlertTexts
 * @property {string} closeButton - Nom du bouton de fermeture, lu par les lecteurs d'écran. Obligatoire avec `canCloseBanner`.
 */

/**
 * @typedef {object} PixBannerAlertArgs
 * @property {'information' | 'error' | 'warning' | 'environment' | 'communication' | 'communication-orga' | 'communication-certif'} [type] - Nature du message, qui détermine ses couleurs et son icône. Par défaut : `information`.
 * @property {string} [actionLabel] - Libellé du lien d'action. N'a d'effet qu'avec `actionUrl`.
 * @property {string} [actionUrl] - Destination du lien : un nom de route Ember, ou une URL contenant une barre oblique, auquel cas le lien s'ouvre dans un nouvel onglet.
 * @property {boolean} [canCloseBanner] - Ajoute un bouton de fermeture.
 * @property {PixBannerAlertTexts} [texts] - Textes du composant. À fournir par l'application consommatrice, dans la langue de son choix. Obligatoire avec `canCloseBanner`.
 * @property {(event: MouseEvent) => unknown} [onCloseBannerTriggerAction] - Appelée avant la fermeture du bandeau, pour mémoriser que l'utilisateur l'a fermé par exemple.
 */

/**
 * @typedef {object} PixBannerAlertSignature
 * @property {HTMLDivElement} Element
 * @property {PixBannerAlertArgs} Args
 * @property {{ default: [] }} Blocks
 */

export default class PixBannerAlert extends Component {
  @tracked isBannerVisible = true;
  get type() {
    return types.includes(this.args.type) ? this.args.type : TYPE_INFO;
  }

  get role() {
    return this.type === TYPE_ERROR ? 'alert' : 'status';
  }

  get icon() {
    return icons[this.type];
  }

  get displayAction() {
    return this.args.actionLabel && this.args.actionUrl;
  }

  get isExternalLink() {
    return this.args.actionUrl.includes('/');
  }

  get canCloseBanner() {
    return this.args.canCloseBanner;
  }

  get closeButtonLabel() {
    warn(
      'PixBannerAlert: @texts.closeButton is required for accessibility when @canCloseBanner is true.',
      Boolean(this.args.texts?.closeButton),
      {
        id: 'pix-ui.banner-alert.texts.close-button.required',
      },
    );

    return this.args.texts?.closeButton;
  }

  get displayBanner() {
    return this.isBannerVisible;
  }

  @action
  async closeBanner(params) {
    if (this.args.onCloseBannerTriggerAction) {
      await this.args.onCloseBannerTriggerAction(params);
    }
    this.isBannerVisible = false;
  }

  <template>
    {{#if this.displayBanner}}
      <div
        class="pix-banner-alert pix-banner-alert--{{this.type}}"
        role={{this.role}}
        ...attributes
      >
        <PixIcon
          @name={{this.icon}}
          @plainIcon={{true}}
          @ariaHidden={{true}}
          class="pix-banner-alert__icon"
        />
        <div>
          {{yield}}
          {{#if this.displayAction}}
            {{#if this.isExternalLink}}
              <a
                class="pix-banner-alert__action"
                href={{@actionUrl}}
                target="_blank"
                rel="noopener noreferrer"
              >
                {{@actionLabel}}
                <PixIcon @name="openNew" class="external-link" @ariaHidden={{true}} />
              </a>
            {{else}}
              <LinkTo
                class="pix-banner-alert__action"
                @route={{@actionUrl}}
              >{{@actionLabel}}</LinkTo>
            {{/if}}
          {{/if}}
        </div>
        {{#if this.canCloseBanner}}
          <div class="pix-banner-alert__close">
            <PixIconButton
              @texts={{hash ariaLabel=this.closeButtonLabel}}
              @iconName="close"
              @size="small"
              @triggerAction={{this.closeBanner}}
            />
          </div>
        {{/if}}
      </div>
    {{/if}}
  </template>
}
