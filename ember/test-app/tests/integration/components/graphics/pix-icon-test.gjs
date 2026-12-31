import { render } from '@1024pix/ember-testing-library';
import { PixIcon } from '@1024pix/nebulix-ember';
import { setupRenderingTest } from 'ember-qunit';
import { module, test } from 'qunit';
import sinon from 'sinon';

module('Integration | Component | pix-icon', function (hooks) {
  setupRenderingTest(hooks);

  const SPRITE_URL = '/@1024pix/nebulix-ember/svg/pix-sprite.svg';

  test('it points at the sprite served as a public asset', async function (assert) {
    // when
    await render(<template><PixIcon @name="add" /></template>);
    const use = this.element.querySelector('.pix-icon use');

    // then
    // An URL relative to the page would break on any route below the root, so
    // it has to stay absolute and match ember-addon.public-assets.
    assert.strictEqual(use.getAttribute('href'), `${SPRITE_URL}#add`);
  });

  test('it renders the plain variant of an icon', async function (assert) {
    // when
    await render(<template><PixIcon @name="bell" @plainIcon={{true}} /></template>);
    const use = this.element.querySelector('.pix-icon use');

    // then
    assert.strictEqual(use.getAttribute('href'), `${SPRITE_URL}#bell_plain`);
  });

  test('it renders the default PixIcon title', async function (assert) {
    // when
    const screen = await render(<template><PixIcon @title="my-title" @icon="help" /></template>);

    // then
    assert.ok(screen.getByRole('img', { name: 'my-title' }));
  });

  module('accessible name warning', function (hooks) {
    let warnStub;

    hooks.beforeEach(function () {
      warnStub = sinon.stub(console, 'warn');
    });

    hooks.afterEach(function () {
      warnStub.restore();
    });

    const hasWarned = () =>
      warnStub.getCalls().some(({ args }) => args.join(' ').includes('has no accessible name'));

    [
      ['nothing hides or names the icon', <template><PixIcon @name="add" /></template>],
      [
        '@ariaHidden is false and nothing names the icon',
        <template><PixIcon @name="add" @ariaHidden={{false}} /></template>,
      ],
      [
        'the icon only has a description',
        <template><PixIcon @name="add" aria-describedby="description" /></template>,
      ],
    ].forEach(function ([description, template]) {
      test(`it warns when ${description}, without hiding it`, async function (assert) {
        // when
        const screen = await render(template);

        // then
        assert.true(hasWarned());
        assert.dom(screen.getByRole('img')).doesNotHaveAttribute('aria-hidden');
      });
    });

    [
      ['@ariaHidden is true', <template><PixIcon @name="add" @ariaHidden={{true}} /></template>],
      ['it has a @title', <template><PixIcon @name="add" @title="Add" /></template>],
      [
        'it has a deprecated @alternativeText',
        <template><PixIcon @name="add" @alternativeText="Add" /></template>,
      ],
      [
        'it has an aria-hidden attribute',
        <template><PixIcon @name="add" aria-hidden="true" /></template>,
      ],
      [
        'it has an aria-label attribute',
        <template><PixIcon @name="add" aria-label="Add" /></template>,
      ],
      [
        'it has an aria-labelledby attribute',
        <template><PixIcon @name="add" aria-labelledby="label" /></template>,
      ],
    ].forEach(function ([description, template]) {
      test(`it does not warn when ${description}`, async function (assert) {
        // when
        await render(template);

        // then
        assert.false(hasWarned());
      });
    });
  });
});
