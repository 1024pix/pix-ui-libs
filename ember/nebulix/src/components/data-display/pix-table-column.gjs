import { warn } from '@ember/debug';
import { hash } from '@ember/helper';
import Component from '@glimmer/component';

import PixIconButton from '../actions/pix-icon-button.gjs';

/**
 * @typedef {object} PixTableColumnTexts
 * @property {string} defaultSort - Nom du bouton de tri quand la colonne n'est pas triée. Obligatoire.
 * @property {string} sortAsc - Nom du bouton de tri quand la colonne est triée par ordre décroissant, et que le clic la triera par ordre croissant. Obligatoire.
 * @property {string} sortDesc - Nom du bouton de tri quand la colonne est triée par ordre croissant, et que le clic la triera par ordre décroissant. Obligatoire.
 */

/**
 * @typedef {object} PixTableColumnArgs
 * @property {'header' | 'cell'} context - Rôle de la colonne au rendu courant. Fourni par `PixTable` : reprenez le paramètre yieldé sans le construire vous-même.
 * @property {'text' | 'number' | 'checkbox' | 'tag' | 'tagDate' | 'link'} [type] - Nature du contenu, qui détermine l'alignement et les espacements de la cellule. Par défaut : `text`.
 * @property {boolean} [isMainRow] - Rend la cellule dans un `<th>` : à réserver à la colonne qui identifie la ligne.
 * @property {(event: MouseEvent) => unknown} [onSort] - Appelée au clic sur le bouton de tri. Sa présence rend la colonne triable.
 * @property {'asc' | 'desc' | null} [sortOrder] - Sens du tri appliqué à cette colonne. `null` signifie « non triée ».
 * @property {PixTableColumnTexts} [texts] - Textes du bouton de tri. À fournir par l'application consommatrice, dans la langue de son choix. Obligatoire pour une colonne triable.
 */

/**
 * @typedef {object} PixTableColumnSignature
 * @property {HTMLTableCellElement} Element
 * @property {PixTableColumnArgs} Args
 * @property {{ header: [], cell: [], subCell: [] }} Blocks
 */

export default class PixTableColumn extends Component {
  get displayHeader() {
    return this.args.context === 'header';
  }

  get type() {
    return this.args.type ?? 'text';
  }

  get sortable() {
    return Boolean(this.args.onSort);
  }

  get sortOrder() {
    if (this.args.sortOrder === undefined) {
      return undefined;
    }
    const correctSortOrders = ['asc', 'desc', null];
    warn(
      'PixTableColumn: you need to provide a valid sortOrder',
      correctSortOrders.includes(this.args.sortOrder),
      {
        id: 'pix-ui.table-column.sortOrder.not-valid',
      },
    );
    return this.args.sortOrder;
  }

  get iconName() {
    const isText = this.type === 'text';
    if (!this.sortOrder) {
      return isText ? 'sortAz' : 'sort';
    }
    if (this.sortOrder === 'asc') {
      return isText ? 'sortAzAsc' : 'sortAsc';
    }
    return isText ? 'sortAzDesc' : 'sortDesc';
  }

  get iconLabel() {
    const { defaultSort, sortAsc, sortDesc } = this.args.texts ?? {};
    warn(
      'PixTableColumn: @texts.defaultSort, @texts.sortAsc and @texts.sortDesc are required for sort buttons.',
      defaultSort && sortAsc && sortDesc,
      {
        id: 'pix-ui.table-column.texts.sort.required',
      },
    );
    if (!this.sortOrder) {
      return defaultSort;
    }
    return this.sortOrder === 'asc' ? sortDesc : sortAsc;
  }

  get ariaSort() {
    if (!this.sortable) {
      return undefined;
    }
    if (!this.sortOrder) {
      return 'none';
    }
    if (this.sortOrder === 'asc') {
      return 'ascending';
    }
    return 'descending';
  }

  get typeClass() {
    const correctTypes = ['number', 'text', 'checkbox', 'tag', 'tagDate', 'link'];
    warn('PixTableColumn: you need to provide a valid type', correctTypes.includes(this.type), {
      id: 'pix-ui.table-column.type.incorrect',
    });
    if (this.args.type === 'number') {
      return `pix-table-column--number`;
    }
    if (this.args.type === 'checkbox') {
      return `pix-table-column--checkbox`;
    }
    if (this.args.type === 'tag') {
      return `pix-table-column--tag`;
    }
    if (this.args.type === 'tagDate') {
      return `pix-table-column--tag-date`;
    }
    if (this.args.type === 'link') {
      return `pix-table-column--link`;
    }
    return '';
  }

  <template>
    {{#if this.displayHeader}}
      <th scope="col" ...attributes aria-sort={{this.ariaSort}}>
        <div class="pix-table-header-container">
          {{yield to="header"}}
          {{#if this.sortable}}
            <PixIconButton
              @texts={{hash ariaLabel=this.iconLabel}}
              @iconName={{this.iconName}}
              @triggerAction={{@onSort}}
              @size="small"
            />
          {{/if}}
        </div>
      </th>
    {{else}}
      {{#if @isMainRow}}
        <th scope="row" class={{this.typeClass}} ...attributes>
          {{yield to="cell"}}
        </th>
      {{else}}
        <td class={{this.typeClass}} ...attributes>
          {{yield to="cell"}}
          {{#if (has-block "subCell")}}
            <p>{{yield to="subCell"}}</p>
          {{/if}}
        </td>
      {{/if}}
    {{/if}}
  </template>
}
