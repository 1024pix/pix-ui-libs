import { render } from '@1024pix/ember-testing-library';
import { click } from '@ember/test-helpers';
import { hbs } from 'ember-cli-htmlbars';
import { setupRenderingTest } from 'ember-qunit';
import { module, test } from 'qunit';
import sinon from 'sinon';

module('Integration | Component | button-link', function (hooks) {
  setupRenderingTest(hooks);

  hooks.beforeEach(function () {
    this.owner.setupRouter();
  });

  test('it renders an HTML link', async function (assert) {
    // when
    await render(hbs`<PixButtonLink href='pix.fr'>
  content
</PixButtonLink>`);

    // then
    const componentElement = this.element.querySelector('a[href="pix.fr"]');
    assert.ok(componentElement);
  });

  test('it renders an EmberJS link', async function (assert) {
    // when
    await render(hbs`<PixButtonLink @route='hello'>
  content
</PixButtonLink>`);

    // then
    const componentElement = this.element.querySelector('a[href="/hello-world"]');
    assert.ok(componentElement);
  });

  test('it renders an EmberJS link with model', async function (assert) {
    // when
    await render(hbs`<PixButtonLink @route='bye' @model='bye'>
  content
</PixButtonLink>`);

    // then
    const componentElement = this.element.querySelector('a[href="/bye/bye"]');
    assert.ok(componentElement);
  });

  test('it renders an EmberJS link with query', async function (assert) {
    // when
    await render(hbs`<PixButtonLink @route='bye' @model='bye' @query={{hash page=3 per_page=20}}>
  content
</PixButtonLink>`);

    // then
    const componentElement = this.element.querySelector('a[href="/bye/bye?page=3&per_page=20"]');
    assert.ok(componentElement);
  });

  module('when it is disabled', function () {
    test('it cannot be followed but is still reachable', async function (assert) {
      // when
      const screen = await render(
        hbs`<PixButtonLink @href='https://pix.fr' @isDisabled={{true}}>content</PixButtonLink>`,
      );

      // then
      const link = screen.getByRole('link', { name: 'content' });
      assert.dom(link).doesNotHaveAttribute('href');
      assert.dom(link).hasAttribute('aria-disabled', 'true');
      assert.dom(link).hasAttribute('tabindex', '0');
    });

    test('it does not navigate to the route', async function (assert) {
      // given
      const router = this.owner.lookup('service:router');
      const transitionTo = sinon.stub(router, 'transitionTo');
      const screen = await render(
        hbs`<PixButtonLink @route='hello' @isDisabled={{true}}>content</PixButtonLink>`,
      );
      const link = screen.getByRole('link', { name: 'content' });

      // when
      await click(link);

      // then
      assert.dom(link).hasAttribute('aria-disabled', 'true');
      assert.true(transitionTo.notCalled);
      assert.notStrictEqual(router.currentRouteName, 'hello');
    });
  });

  test('it has no disabled attribute by default', async function (assert) {
    // when
    const screen = await render(hbs`<PixButtonLink @href='https://pix.fr'>content</PixButtonLink>`);

    // then
    const link = screen.getByRole('link', { name: 'content' });
    assert.dom(link).hasAttribute('href', 'https://pix.fr');
    assert.dom(link).doesNotHaveAttribute('aria-disabled');
    assert.dom(link).doesNotHaveAttribute('tabindex');
  });
});
