import { warn } from '@ember/debug';
import { fn } from '@ember/helper';
import Component from '@glimmer/component';

import PixStep from './pix-step.gjs';

/**
 * @typedef {object} PixStepperStep
 * @property {string} [title] - Intitulé de l'étape.
 * @property {string} [subtitle] - Précision affichée sous l'intitulé.
 * @property {boolean} hideLabel - Ne pas afficher le titre et sous titre des étapes
 */

/**
 * @typedef {object} PixStepperTexts
 * @property {string} ariaLabel - Résumé de la progression, lu par les lecteurs d'écran (ex. « Étape 2 sur 3 »). Obligatoire.
 * @property {string} completedStep - Texte ajouté à chaque étape terminée, lu par les lecteurs d'écran (ex. « Étape terminée ») : la coche n'est que visuelle. Obligatoire avec la coche.
 */

/**
 * @typedef {object} PixStepperArgs
 * @property {PixStepperStep[]} steps - Étapes du parcours, dans l'ordre. Obligatoire.
 * @property {'default' | 'primary--light'} variant - Change l'aspect du stepper en fonction de son fond
 * @property {boolean} hideLabel - Ne pas afficher le titre et sous titre des étapes
 * @property {number} currentStep - Numéro de l'étape en cours, à partir de 1. Obligatoire.
 * @property {PixStepperTexts} texts - Textes affichés par le composant. À fournir par l'application consommatrice, dans la langue de son choix. Obligatoire.
 * @property {(stepNumber: number) => void} [onStepClick] - Callback appelé avec le numéro de l'étape au clic. Active le mode navigation. Sans cette prop, le composant est non-interactif.
 * @property {(stepNumber: number) => boolean} [canNavigateTo] - Fonction optionnelle qui détermine si une étape est cliquable. Reçoit le numéro d'une étape et retourne `true` si elle doit être cliquable. Sans cette prop, toutes les étapes sont cliquables dès que `@onStepClick` est fourni.
 */

/**
 * @typedef {object} PixStepperSignature
 * @property {HTMLOListElement} Element
 * @property {PixStepperArgs} Args
 * @property {{}} Blocks
 */

export default class PixStepperComponent extends Component {
  constructor(...args) {
    super(...args);
    warn(
      'PixStepper: @texts attribute is mandatory for accessibility.',
      Boolean(this.args.texts?.ariaLabel),
      {
        id: 'pix-ui.stepper-component.texts.mandatory',
      },
    );
  }

  get hasCompletedStep() {
    return this.args.currentStep > 1;
  }

  get texts() {
    const { texts, hideValidationCheck } = this.args;
    warn(
      'PixStepper: @texts.completedStep is required for accessibility.',
      Boolean(texts?.completedStep) || hideValidationCheck || !this.hasCompletedStep,
      {
        id: 'pix-ui.stepper-component.texts.completed-step.required',
      },
    );
    return texts;
  }

  get cssClass() {
    const classes = ['pix-stepper'];

    if (this.args.steps.length > 3) {
      classes.push('pix-stepper--long');
    }

    if (this.args.variant) {
      classes.push(`pix-stepper--${this.args.variant}`);
    }

    if (this.args.hideValidationCheck) {
      classes.push(`pix-stepper--hide-previous-cross-validation`);
    }

    return classes.join(' ');
  }

  get stepsWithState() {
    const { onStepClick, canNavigateTo, steps, currentStep } = this.args;
    const currentStepIndex = currentStep - 1;

    return steps.map((step, index) => {
      const stepNumber = index + 1;
      const isClickable = onStepClick ? (canNavigateTo ? canNavigateTo(stepNumber) : true) : false;

      return {
        ...step,
        stepNumber,
        isCurrent: index === currentStepIndex,
        isClickable,
        isCompleted: index < currentStepIndex,
      };
    });
  }

  <template>
    <ol class={{this.cssClass}} role="list" ...attributes aria-label={{@texts.ariaLabel}}>
      {{#each this.stepsWithState as |step index|}}
        <PixStep
          @index={{index}}
          @hideLabel={{@hideLabel}}
          @title={{step.title}}
          @subtitle={{step.subtitle}}
          @isCurrent={{step.isCurrent}}
          @isCompleted={{step.isCompleted}}
          @texts={{this.texts}}
          @isClickable={{step.isClickable}}
          @onClick={{if step.isClickable (fn @onStepClick step.stepNumber)}}
        />
      {{/each}}
    </ol>
  </template>
}
