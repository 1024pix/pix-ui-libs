import { render, within } from '@1024pix/ember-testing-library';
import { blur, focus, settled, triggerEvent, triggerKeyEvent } from '@ember/test-helpers';
import { hbs } from 'ember-cli-htmlbars';
import { setupRenderingTest } from 'ember-qunit';
import { module, test } from 'qunit';
import sinon from 'sinon';

module('Integration | Component | pix-navigation-button', function (hooks) {
  setupRenderingTest(hooks);
  hooks.beforeEach(function () {
    this.owner.setupRouter();
  });
  test('it renders an HTML link', async function (assert) {
    // when
    const screen = await render(
      hbs`<PixNavigationButton href='https://pix.fr'>content</PixNavigationButton>`,
    );

    // then
    const link = screen.getByRole('link', { name: 'content' });
    assert.strictEqual(link.getAttribute('href'), 'https://pix.fr');
  });

  test('it renders an icon for an HTML link ', async function (assert) {
    // when
    const screen = await render(
      hbs`<PixNavigationButton
  href='https://pix.fr'
  title='pix.fr'
  @target='_blank'
>content</PixNavigationButton>`,
    );

    // then
    const link = screen.getByRole('link', { name: 'content' });
    assert.ok(within(link).getByRole('img', { hidden: true }));
  });

  test('it renders an EmberJS link', async function (assert) {
    // when
    const screen = await render(
      hbs`<PixNavigationButton @route='hello'>content</PixNavigationButton>`,
    );

    // then
    const link = screen.getByRole('link', { name: 'content' });
    assert.strictEqual(link.getAttribute('href'), '/hello-world');
  });

  test('it renders an EmberJS link  with model', async function (assert) {
    // when
    const screen = await render(
      hbs`<PixNavigationButton @route='bye' @model='bye'>content</PixNavigationButton>`,
    );

    // then
    const link = screen.getByRole('link', { name: 'content' });
    assert.strictEqual(link.getAttribute('href'), '/bye/bye');
  });

  test('it renders an EmberJS link  with model and query params', async function (assert) {
    // when
    const screen = await render(
      hbs`<PixNavigationButton
  @route='bye'
  @model='bye'
  @query={{hash page=3 per_page=20}}
>content</PixNavigationButton>`,
    );

    // then
    const link = screen.getByRole('link', { name: 'content' });
    assert.strictEqual(link.getAttribute('href'), '/bye/bye?page=3&per_page=20');
  });

  test('it renders an icon', async function (assert) {
    // when
    const screen = await render(
      hbs`<PixNavigationButton @route='hello' @icon='coversionPath'>content</PixNavigationButton>`,
    );

    // then
    const link = screen.getByRole('link', { name: 'content' });
    assert.ok(within(link).getByRole('img', { hidden: true }));
  });

  test('it renders an plainIcon icon when @route is current route ', async function (assert) {
    const routerService = this.owner.lookup('service:router');
    sinon.stub(routerService, 'currentRouteName').value('hello');
    // when
    const screen = await render(
      hbs`<PixNavigationButton @route='hello' @icon='campaign'>content</PixNavigationButton>`,
    );

    // then
    const link = screen.getByRole('link', { name: 'content' });
    const image = within(link).getByRole('img', { hidden: true });

    assert.ok(image.querySelector('use').getAttribute('href').endsWith('plain'));
  });

  module('when navigation is shrunk', function () {
    test('it keeps the same link element, its focus and its accessible name', async function (assert) {
      // given
      const shrinkNavigationService = this.owner.lookup('service:shrinkNavigationService');
      const screen = await render(
        hbs`<PixNavigationButton @route='hello' @icon='power'>content</PixNavigationButton>`,
      );
      const link = screen.getByRole('link', { name: 'content' });
      await focus(link);

      // when
      shrinkNavigationService.isShrunk = true;
      await settled();

      // then
      assert.strictEqual(screen.getByRole('link', { name: 'content' }), link);
      assert.dom(link).hasClass('pix-navigation-button--shrunk');
      assert.dom(link).isFocused();
    });

    test('it displays the tooltip on hover', async function (assert) {
      // given
      this.owner.lookup('service:shrinkNavigationService').isShrunk = true;
      const screen = await render(
        hbs`<PixNavigationButton @route='hello' @icon='power'>content</PixNavigationButton>`,
      );
      const container = screen.getByRole('link').parentElement;
      assert.dom('.pix-navigation-button__tooltip').doesNotExist();

      // when / then
      await triggerEvent(container, 'mouseenter');
      assert.dom('.pix-navigation-button__tooltip').hasText('content');

      await triggerEvent(container, 'mouseleave');
      assert.dom('.pix-navigation-button__tooltip').doesNotExist();
    });

    test('it displays the tooltip on focus', async function (assert) {
      // given
      this.owner.lookup('service:shrinkNavigationService').isShrunk = true;
      const screen = await render(
        hbs`<PixNavigationButton @route='hello' @icon='power'>content</PixNavigationButton>`,
      );
      const link = screen.getByRole('link');

      // when / then
      await focus(link);
      assert.dom('.pix-navigation-button__tooltip').hasText('content');

      await blur(link);
      assert.dom('.pix-navigation-button__tooltip').doesNotExist();
    });
  });

  test('it hides the tooltip with the escape key', async function (assert) {
    // given
    const screen = await render(
      hbs`<PixNavigationButton @route='hello' @icon='power' @iconOnly={{true}}>content</PixNavigationButton>`,
    );
    const link = screen.getByRole('link');
    await focus(link);
    assert.dom('.pix-navigation-button__tooltip').hasText('content');

    // when
    await triggerKeyEvent(link, 'keyup', 'Escape');

    // then
    assert.dom('.pix-navigation-button__tooltip').doesNotExist();
    assert.dom(link).isFocused();
  });

  test('it does not display a tooltip when navigation is expanded', async function (assert) {
    // given
    const screen = await render(
      hbs`<PixNavigationButton @route='hello' @icon='power'>content</PixNavigationButton>`,
    );

    // when
    await focus(screen.getByRole('link'));

    // then
    assert.dom('.pix-navigation-button__tooltip').doesNotExist();
  });

  [
    { step: 'past', ariaCurrent: null },
    { step: 'current', ariaCurrent: 'step' },
    { step: 'upcoming', ariaCurrent: null },
  ].forEach(function ({ step, ariaCurrent }) {
    test(`it marks the entry as a ${step} step`, async function (assert) {
      // given
      this.step = step;

      // when
      const screen = await render(
        hbs`<PixNavigationButton href='#section' @icon='power' @step={{this.step}}>content</PixNavigationButton>`,
      );

      // then
      const link = screen.getByRole('link', { name: 'content' });
      assert.dom(link).hasClass(`pix-navigation-button--step-${step}`);
      assert.strictEqual(link.getAttribute('aria-current'), ariaCurrent);
    });
  });

  [
    { step: 'past', isPlain: true },
    { step: 'current', isPlain: true },
    { step: 'upcoming', isPlain: false },
  ].forEach(function ({ step, isPlain }) {
    test(`it ${isPlain ? 'fills' : 'does not fill'} the icon of a hovered ${step} step`, async function (assert) {
      // given
      this.step = step;
      const screen = await render(
        hbs`<PixNavigationButton href='#section' @icon='signpost' @step={{this.step}}>content</PixNavigationButton>`,
      );
      const link = screen.getByRole('link', { name: 'content' });
      const isIconPlain = () => link.querySelector('use').getAttribute('href').endsWith('plain');
      assert.false(isIconPlain());

      // when
      await triggerEvent(link.parentElement, 'mouseenter');

      // then
      assert.strictEqual(isIconPlain(), isPlain);
    });
  });

  test('it announces an upcoming step as a disabled link, without target but focusable', async function (assert) {
    // when
    const screen = await render(
      hbs`<PixNavigationButton @route='hello' @icon='power' @step='upcoming'>content</PixNavigationButton>`,
    );

    // then
    const link = screen.getByRole('link', { name: 'content' });
    assert.dom(link).hasAttribute('aria-disabled', 'true');
    assert.dom(link).doesNotHaveAttribute('href');
    await focus(link);
    assert.dom(link).isFocused();
  });

  [
    { currentRouteName: 'hello', isActive: true, ariaCurrent: 'page' },
    { currentRouteName: 'hello.child', isActive: true, ariaCurrent: 'true' },
    { currentRouteName: 'bye', isActive: false, ariaCurrent: null },
  ].forEach(function ({ currentRouteName, isActive, ariaCurrent }) {
    test(`it sets aria-current to ${ariaCurrent} when current route is ${currentRouteName}`, async function (assert) {
      // given
      const routerService = this.owner.lookup('service:router');
      sinon.stub(routerService, 'currentRouteName').value(currentRouteName);
      sinon.stub(routerService, 'isActive').returns(isActive);

      // when
      const screen = await render(
        hbs`<PixNavigationButton @route='hello' @icon='power'>content</PixNavigationButton>`,
      );

      // then
      assert.strictEqual(screen.getByRole('link').getAttribute('aria-current'), ariaCurrent);
    });
  });

  test('it displays the plain icon of an EmberJS link with @iconPlain', async function (assert) {
    // when
    await render(
      hbs`<PixNavigationButton @route='hello' @icon='bell' @iconPlain={{true}}>content</PixNavigationButton>`,
    );

    // then
    const icon = this.element.querySelector('.pix-navigation-button__icon use');
    assert.true(icon.getAttribute('href').endsWith('#bell_plain'));
  });

  module('when @iconOnly is true', function () {
    test('it keeps the label as the accessible name of an EmberJS link', async function (assert) {
      // when
      const screen = await render(
        hbs`<PixNavigationButton
  @route='bye'
  @model='bye'
  @query={{hash page=3}}
  @target='_blank'
  @icon='power'
  @iconOnly={{true}}
>content</PixNavigationButton>`,
      );

      // then
      const link = screen.getByRole('link', { name: 'content' });
      assert.dom(link).hasClass('pix-navigation-button--icon-only');
      assert.dom(link).hasAttribute('href', '/bye/bye?page=3');
      assert.dom(link).hasAttribute('target', '_blank');
    });

    test('it keeps the label as the accessible name of an HTML link', async function (assert) {
      // when
      const screen = await render(
        hbs`<PixNavigationButton href='https://pix.fr' @icon='power' @iconOnly={{true}}>content</PixNavigationButton>`,
      );

      // then
      assert
        .dom(screen.getByRole('link', { name: 'content' }))
        .hasAttribute('href', 'https://pix.fr');
    });
  });
});
