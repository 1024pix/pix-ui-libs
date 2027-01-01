import { render } from '@1024pix/ember-testing-library';
import { blur, focus, settled, triggerKeyEvent, waitFor, waitUntil } from '@ember/test-helpers';
import userEvent from '@testing-library/user-event';
import { hbs } from 'ember-cli-htmlbars';
import { setupRenderingTest } from 'ember-qunit';
import { module, test } from 'qunit';

module('Integration | Component | pix-tooltip', function (hooks) {
  setupRenderingTest(hooks);

  const TOOLTIP_SELECTOR = '.pix-tooltip__content';
  const text = 'Un texte à afficher au survol du contenu de la tooltip';

  test('it renders the tooltip text', async function (assert) {
    // given
    this.set('text', text);

    // when
    await render(hbs`<PixTooltip>
  <:triggerElement>
    template block text
  </:triggerElement>

  <:tooltip>
    {{this.text}}
  </:tooltip>
</PixTooltip>`);

    // then
    assert.contains(text);
  });

  test('it renders only the inner data if there is no tooltip text', async function (assert) {
    // when
    await render(hbs`<PixTooltip>
  <:triggerElement>
    template block text
  </:triggerElement>
</PixTooltip>`);

    // then
    const tooltipContentElement = this.element.querySelector(TOOLTIP_SELECTOR);
    assert.contains('template block text');
    assert.notOk(tooltipContentElement);
  });

  test('it renders only the inner data if hide is true', async function (assert) {
    // when
    await render(hbs`<PixTooltip @hide={{true}}>
  <:triggerElement>
    template block text
  </:triggerElement>
  <:tooltip></:tooltip>
</PixTooltip>`);

    // then
    const tooltipContentElement = this.element.querySelector(TOOLTIP_SELECTOR);
    assert.contains('template block text');
    assert.notOk(tooltipContentElement);
  });

  module('trigger element tabindex', function () {
    const TRIGGER_ELEMENT_SELECTOR = '.pix-tooltip__trigger-element';

    test('it adds a tabindex to the trigger element by default', async function (assert) {
      // when
      await render(hbs`<PixTooltip>
  <:triggerElement>
    template block text
  </:triggerElement>
  <:tooltip>Some tooltip</:tooltip>
</PixTooltip>`);

      // then
      assert.dom(TRIGGER_ELEMENT_SELECTOR).hasAttribute('tabindex', '0');
    });

    test('it does not add a tabindex to the trigger element when it is already focusable', async function (assert) {
      // when
      await render(hbs`<PixTooltip @isTriggerElementFocusable={{true}}>
  <:triggerElement>
    template block text
  </:triggerElement>
  <:tooltip>Some tooltip</:tooltip>
</PixTooltip>`);

      // then
      assert.dom(TRIGGER_ELEMENT_SELECTOR).doesNotHaveAttribute('tabindex');
    });

    test('it adds a tabindex to the trigger element when isTriggerElementFocusable is false', async function (assert) {
      // when
      await render(hbs`<PixTooltip @isTriggerElementFocusable={{false}}>
  <:triggerElement>
    template block text
  </:triggerElement>
  <:tooltip>Some tooltip</:tooltip>
</PixTooltip>`);

      // then
      assert.dom(TRIGGER_ELEMENT_SELECTOR).hasAttribute('tabindex', '0');
    });
  });

  module('trigger element which is already focusable', function () {
    const TRIGGER_ELEMENT_SELECTOR = '.pix-tooltip__trigger-element';

    test('it does not add a second tab stop, unless the button gets disabled', async function (assert) {
      // given
      this.set('disabled', false);
      await render(hbs`<PixTooltip @id='infobulle'>
  <:triggerElement><button type='button' disabled={{this.disabled}}>Copier</button></:triggerElement>
  <:tooltip>Some tooltip</:tooltip>
</PixTooltip>`);
      assert.dom(TRIGGER_ELEMENT_SELECTOR).doesNotHaveAttribute('tabindex');
      assert.dom(TRIGGER_ELEMENT_SELECTOR).doesNotHaveAttribute('aria-describedby');

      // when
      this.set('disabled', true);
      await waitFor('.pix-tooltip__trigger-element[tabindex]');

      // then
      assert.dom(TRIGGER_ELEMENT_SELECTOR).hasAttribute('tabindex', '0');
      assert.dom(TRIGGER_ELEMENT_SELECTOR).hasAttribute('aria-describedby', 'infobulle');
    });

    test('it does not add a tab stop when there is no tooltip to display', async function (assert) {
      // when
      await render(hbs`<PixTooltip @hide={{true}}>
  <:triggerElement>Texte</:triggerElement>
  <:tooltip>Some tooltip</:tooltip>
</PixTooltip>`);

      // then
      assert.dom(TRIGGER_ELEMENT_SELECTOR).doesNotHaveAttribute('tabindex');
    });
  });

  module('display', function (hooks) {
    hooks.beforeEach(async function () {
      await render(hbs`<PixTooltip>
  <:triggerElement>Déclencheur</:triggerElement>
  <:tooltip>Some tooltip</:tooltip>
</PixTooltip>`);
    });

    test('it is displayed while its own trigger is focused', async function (assert) {
      assert.dom(TOOLTIP_SELECTOR).hasStyle({ visibility: 'hidden' });

      await focus('.pix-tooltip__trigger-element');
      assert.dom(TOOLTIP_SELECTOR).hasStyle({ visibility: 'visible' });

      await blur('.pix-tooltip__trigger-element');
      await waitUntil(() => !this.element.querySelector('.pix-tooltip--visible'));
      assert.dom(TOOLTIP_SELECTOR).hasStyle({ visibility: 'hidden' });
    });

    test('it stays displayed while the tooltip is hovered', async function (assert) {
      const user = userEvent.setup();

      await user.hover(this.element.querySelector('.pix-tooltip__trigger-element'));
      await settled();
      assert.dom(TOOLTIP_SELECTOR).hasStyle({ visibility: 'visible' });

      await user.hover(this.element.querySelector(TOOLTIP_SELECTOR));
      await settled();
      assert.dom(TOOLTIP_SELECTOR).hasStyle({ visibility: 'visible' });

      await user.hover(document.body);
      await settled();
      assert.dom('.pix-tooltip').doesNotHaveClass('pix-tooltip--visible');
    });

    test('it hides with the escape key while hovered, without focus', async function (assert) {
      // given
      await userEvent.hover(this.element.querySelector('.pix-tooltip__trigger-element'));
      await settled();
      assert.dom('.pix-tooltip').hasClass('pix-tooltip--visible');

      // when
      await triggerKeyEvent(document.body, 'keyup', 'Escape');

      // then
      assert.dom('.pix-tooltip').doesNotHaveClass('pix-tooltip--visible');
    });
  });

  test('it dismissed tooltip on escape keyup', async function (assert) {
    // given
    const screen = await render(hbs`<PixTooltip @position='bottom'>
  <:triggerElement>
    <PixButton>Trigger</PixButton>
  </:triggerElement>
  <:tooltip>Some tooltip</:tooltip>
</PixTooltip>`);

    // when
    await screen.getByRole('button', { name: 'Trigger' }).focus();

    await userEvent.keyboard('[Escape]');

    // then
    assert.dom('.pix-tooltip').doesNotHaveClass('pix-tooltip--visible');
  });

  module('tooltip position', function () {
    const TOOLTIP_POSITION_SELECTOR = 'pix-tooltip__content--';

    [
      'top',
      'top-left',
      'top-right',
      'right',
      'left',
      'bottom',
      'bottom-left',
      'bottom-right',
    ].forEach(function (position) {
      test(`it can render ${position}`, async function (assert) {
        // given
        this.set('text', text);
        this.set('position', position);

        // when
        await render(hbs`<PixTooltip @position={{this.position}}>
  <:tooltip>
    {{this.text}}
  </:tooltip>
</PixTooltip>`);

        // then
        const tooltipContentElement = this.element.querySelector(TOOLTIP_SELECTOR);
        assert.ok(
          tooltipContentElement.classList.toString().includes(TOOLTIP_POSITION_SELECTOR + position),
        );
      });
    });
  });

  module('tooltip light display', function () {
    const LIGHT_CLASS = 'pix-tooltip__content--light';

    test('it can render in dark mode', async function (assert) {
      // given
      this.set('text', text);

      // when
      await render(hbs`<PixTooltip>
  <:tooltip>
    {{this.text}}
  </:tooltip>
</PixTooltip>`);

      // then
      const tooltipContentElement = this.element.querySelector(TOOLTIP_SELECTOR);
      const tooltipContentClasses = tooltipContentElement.classList.toString().trim();
      assert.false(tooltipContentClasses.includes(LIGHT_CLASS));
    });

    test('it can render in light mode', async function (assert) {
      // given
      this.set('text', text);

      // when
      await render(hbs`<PixTooltip @isLight={{true}}>
  <:tooltip>
    {{this.text}}
  </:tooltip>
</PixTooltip>`);

      // then
      const tooltipContentElement = this.element.querySelector(TOOLTIP_SELECTOR);
      assert.ok(tooltipContentElement.classList.toString().includes(LIGHT_CLASS));
    });
  });

  module('tooltip inline display', function () {
    const INLINE_CLASS = 'pix-tooltip__content--inline';

    test('it can render in multiple lines', async function (assert) {
      // given
      this.set('text', text);

      // when
      await render(hbs`<PixTooltip>
  <:tooltip>
    {{this.text}}
  </:tooltip>
</PixTooltip>`);
      const tooltipContentElement = this.element.querySelector(TOOLTIP_SELECTOR);
      const tooltipContentClasses = tooltipContentElement.classList.toString().trim();

      // then
      assert.false(tooltipContentClasses.includes(INLINE_CLASS));
    });

    test('it can render inline', async function (assert) {
      // given
      this.set('text', text);

      // when
      await render(hbs`<PixTooltip @isInline={{true}}>
  <:tooltip>
    {{this.text}}
  </:tooltip>
</PixTooltip>`);

      // then
      const tooltipContentElement = this.element.querySelector(TOOLTIP_SELECTOR);
      assert.ok(tooltipContentElement.classList.toString().includes(INLINE_CLASS));
    });
  });

  module('tooltip wide display', function () {
    const WIDE_CLASS = 'pix-tooltip__content--wide';

    test('it can render not widely', async function (assert) {
      // given
      this.set('text', text);

      // when
      await render(hbs`<PixTooltip>
  <:tooltip>
    {{this.text}}
  </:tooltip>
</PixTooltip>`);

      // then
      const tooltipContentElement = this.element.querySelector(TOOLTIP_SELECTOR);
      const tooltipContentClasses = tooltipContentElement.classList.toString().trim();
      assert.false(tooltipContentClasses.includes(WIDE_CLASS));
    });

    test('it can render widely', async function (assert) {
      // given
      this.set('text', text);

      // when
      await render(hbs`<PixTooltip @isWide={{true}}>
  <:tooltip>
    {{this.text}}
  </:tooltip>
</PixTooltip>`);

      // then
      const tooltipContentElement = this.element.querySelector(TOOLTIP_SELECTOR);
      assert.ok(tooltipContentElement.classList.toString().includes(WIDE_CLASS));
    });
  });
});
