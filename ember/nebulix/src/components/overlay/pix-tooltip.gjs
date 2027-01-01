import { on } from '@ember/modifier';
import { action } from '@ember/object';
import Component from '@glimmer/component';
import { tracked } from '@glimmer/tracking';
import { modifier } from 'ember-modifier';
import { and, not } from 'ember-truth-helpers';

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join();

/**
 * Makes the trigger focusable, unless its content already is: a second tab stop,
 * without a role or a name, would be silent.
 */
const focusableTrigger = modifier((element, [isEnabled, tooltipId]) => {
  if (!isEnabled) return;

  let isContentFocusable;

  function update() {
    const wasContentFocusable = isContentFocusable;
    isContentFocusable = Boolean(element.querySelector(FOCUSABLE_SELECTOR));
    // The observer also sees the changes made below.
    if (isContentFocusable === wasContentFocusable) return;

    if (isContentFocusable) {
      element.removeAttribute('tabindex');
      element.removeAttribute('aria-describedby');
    } else {
      element.setAttribute('tabindex', '0');
      if (tooltipId) element.setAttribute('aria-describedby', tooltipId);
    }
  }

  update();
  // The content can change afterwards, such as a button which gets disabled.
  const observer = new MutationObserver(update);
  observer.observe(element, {
    subtree: true,
    childList: true,
    attributeFilter: ['disabled', 'href', 'tabindex'],
  });

  return () => {
    observer.disconnect();
    element.removeAttribute('tabindex');
    element.removeAttribute('aria-describedby');
  };
});

/**
 * Listens to the whole page: a tooltip displayed on hover has no focus inside,
 * hence receives no key.
 */
const hideOnEscape = modifier((element, [isVisible, hide]) => {
  if (!isVisible) return;

  function handleKeyUp(event) {
    if (event.key === 'Escape') hide();
  }

  document.addEventListener('keyup', handleKeyUp);
  return () => document.removeEventListener('keyup', handleKeyUp);
});

/**
 * @typedef {object} PixTooltipArgs
 * @property {string} [id] - Identifiant de l'infobulle, à reprendre dans l'`aria-describedby` du déclencheur.
 * @property {'top' | 'top-left' | 'top-right' | 'right' | 'bottom' | 'bottom-left' | 'bottom-right' | 'left'} [position] - Position de l'infobulle par rapport au déclencheur. Par défaut : `top`.
 * @property {boolean} [hide] - Empêche l'affichage de l'infobulle, même au survol.
 * @property {boolean} [isTriggerElementFocusable] - Indique que le déclencheur est déjà accessible au clavier. Par défaut, le composant le détecte, et n'ajoute un `tabindex` que si le déclencheur ne contient aucun élément focalisable.
 * @property {boolean} [isWide] - Élargit l'infobulle, pour un texte de plusieurs lignes.
 * @property {boolean} [isLight] - Applique le fond clair.
 * @property {boolean} [isInline] - Aligne l'infobulle sur un déclencheur placé au fil du texte.
 */

/**
 * @typedef {object} PixTooltipSignature
 * @property {HTMLDivElement} Element
 * @property {PixTooltipArgs} Args
 * @property {{ triggerElement: [], tooltip: [] }} Blocks
 */

export default class PixTooltip extends Component {
  @tracked isHovered = false;
  @tracked isFocused = false;

  get position() {
    const correctsPosition = [
      'top',
      'right',
      'bottom',
      'bottom-left',
      'bottom-right',
      'left',
      'top-left',
      'top-right',
    ];
    return correctsPosition.includes(this.args.position) ? this.args.position : 'top';
  }

  get display() {
    return typeof this.args.hide === 'undefined' || !this.args.hide;
  }

  get isTooltipVisible() {
    return this.isHovered || this.isFocused;
  }

  @action
  showOnHover() {
    this.isHovered = true;
  }

  @action
  hideOnMouseLeave() {
    this.isHovered = false;
  }

  @action
  showOnFocus(event) {
    // A click also moves the focus: the tooltip must not stay once the pointer left.
    this.isFocused = event.target.matches(':focus-visible');
  }

  @action
  hideOnBlur(event) {
    if (event.currentTarget.contains(event.relatedTarget)) return;

    // Removing the focused element from the page also triggers this event, during a render.
    setTimeout(() => (this.isFocused = false));
  }

  @action
  hideTooltip() {
    this.isHovered = false;
    this.isFocused = false;
  }

  <template>
    <div
      class="pix-tooltip {{if this.isTooltipVisible 'pix-tooltip--visible' ''}}"
      {{hideOnEscape this.isTooltipVisible this.hideTooltip}}
      {{on "mouseenter" this.showOnHover}}
      {{on "mouseleave" this.hideOnMouseLeave}}
      {{on "focusin" this.showOnFocus}}
      {{on "focusout" this.hideOnBlur}}
      ...attributes
    >
      {{#if (has-block "triggerElement")}}
        <span
          class="pix-tooltip__trigger-element"
          {{focusableTrigger
            (and (has-block "tooltip") this.display (not @isTriggerElementFocusable))
            @id
          }}
        >
          {{yield to="triggerElement"}}
        </span>
      {{/if}}

      {{#if (has-block "tooltip")}}
        {{#if this.display}}
          <span
            id={{@id}}
            role="tooltip"
            class="pix-tooltip__content pix-tooltip__content--{{this.position}}
              {{if @isInline 'pix-tooltip__content--inline'}}
              {{if @isLight 'pix-tooltip__content--light'}}
              {{if @isWide 'pix-tooltip__content--wide'}}"
          >
            {{yield to="tooltip"}}
          </span>
        {{/if}}
      {{/if}}
    </div>
  </template>
}
