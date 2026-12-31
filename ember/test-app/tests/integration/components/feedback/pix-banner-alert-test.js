import { render } from '@1024pix/ember-testing-library';
import { click } from '@ember/test-helpers';
import { hbs } from 'ember-cli-htmlbars';
import { setupRenderingTest } from 'ember-qunit';
import { module, test } from 'qunit';
import sinon from 'sinon';

module('Integration | Component | PixBannerAlert', function (hooks) {
  setupRenderingTest(hooks);

  const COMPONENT_SELECTOR = '.pix-banner-alert';

  test('it renders the default PixBannerAlert', async function (assert) {
    // when
    await render(hbs`<PixBannerAlert>
  Mon texte
</PixBannerAlert>`);

    // then
    assert.contains('Mon texte');
    const componentElement = this.element.querySelector(COMPONENT_SELECTOR);
    // TODO: Fix this the next time the file is edited.
    // eslint-disable-next-line qunit/no-assert-equal
    assert.equal(
      componentElement.classList.toString().trim(),
      'pix-banner-alert pix-banner-alert--information',
    );
  });

  test('it renders the PixBannerAlert with type warning', async function (assert) {
    // when
    await render(hbs`<PixBannerAlert @type='warning'>
  Mon texte
</PixBannerAlert>`);

    // then
    const componentElement = this.element.querySelector(COMPONENT_SELECTOR);
    // TODO: Fix this the next time the file is edited.
    // eslint-disable-next-line qunit/no-assert-equal
    assert.equal(
      componentElement.classList.toString().trim(),
      'pix-banner-alert pix-banner-alert--warning',
    );
  });

  test('it renders the PixBannerAlert with type error', async function (assert) {
    // when
    await render(hbs`<PixBannerAlert @type='error'>
  Mon texte
</PixBannerAlert>`);

    // then
    const componentElement = this.element.querySelector(COMPONENT_SELECTOR);
    // TODO: Fix this the next time the file is edited.
    // eslint-disable-next-line qunit/no-assert-equal
    assert.equal(
      componentElement.classList.toString().trim(),
      'pix-banner-alert pix-banner-alert--error',
    );
  });

  test('it renders the PixBannerAlert with external url', async function (assert) {
    // given
    this.set('actionUrl', 'www.test.fr/');
    this.set('actionLabel', 'Explorer');

    //when
    await render(
      hbs`<PixBannerAlert @actionUrl={{this.actionUrl}} @actionLabel={{this.actionLabel}} />`,
    );

    // then
    assert.contains('Explorer');
    // TODO: Fix this the next time the file is edited.
    // eslint-disable-next-line qunit/no-assert-equal
    assert.equal(this.element.querySelector('a').getAttribute('href'), 'www.test.fr/');
  });

  test('it renders the PixBannerAlert with internal link', async function (assert) {
    // given

    this.set('actionUrl', 'campaign.participants');
    this.set('actionLabel', 'Explorer');

    //when
    await render(
      hbs`<PixBannerAlert @actionUrl={{this.actionUrl}} @actionLabel={{this.actionLabel}} />`,
    );

    // then
    assert.contains('Explorer');
  });
  test('it renders the PixBannerAlert with close icon', async function (assert) {
    // given
    this.set('canCloseBanner', true);

    //when
    const screen =
      await render(hbs`<PixBannerAlert @type='warning' @canCloseBanner={{this.canCloseBanner}} @texts={{hash closeButton='Fermer'}}>
  Mon texte
</PixBannerAlert>`);

    // then
    await click(screen.getByRole('button', { name: /Fermer/ }));
    assert.notOk(screen.queryByText('Mon texte'));
  });

  [undefined, 'warning', 'environment', 'communication'].forEach(function (type) {
    test(`it is announced as a status when the type is ${type}`, async function (assert) {
      // given
      this.type = type;

      // when
      const screen = await render(
        hbs`<PixBannerAlert @type={{this.type}}>Message</PixBannerAlert>`,
      );

      // then
      assert.dom(screen.getByRole('status')).containsText('Message');
      assert.dom(screen.queryByRole('alert')).doesNotExist();
    });
  });

  test('it is announced as an alert when the type is error', async function (assert) {
    // given
    this.type = 'error';

    // when
    const screen = await render(hbs`<PixBannerAlert @type={{this.type}}>Message</PixBannerAlert>`);

    // then
    assert.dom(screen.getByRole('alert')).containsText('Message');
  });

  test('it is possible to translate the close button', async function (assert) {
    // when
    const screen = await render(
      hbs`<PixBannerAlert @canCloseBanner={{true}} @texts={{hash closeButton='Close'}}>Text</PixBannerAlert>`,
    );

    // then
    assert.dom(screen.getByRole('button', { name: 'Close' })).exists();
  });

  module('texts warning', function (hooks) {
    let warnStub;

    hooks.beforeEach(function () {
      warnStub = sinon.stub(console, 'warn');
    });

    hooks.afterEach(function () {
      warnStub.restore();
    });

    test('it warns when the close button has no text', async function (assert) {
      // when
      await render(hbs`<PixBannerAlert @canCloseBanner={{true}}>Text</PixBannerAlert>`);

      // then
      assert.true(
        warnStub.calledWith(
          'WARNING: PixBannerAlert: @texts.closeButton is required for accessibility when @canCloseBanner is true.',
        ),
      );
    });

    test('it does not warn when the close button has a text', async function (assert) {
      // when
      await render(
        hbs`<PixBannerAlert @canCloseBanner={{true}} @texts={{hash closeButton='Close'}}>Text</PixBannerAlert>`,
      );

      // then
      assert.false(
        warnStub.calledWith(
          'WARNING: PixBannerAlert: @texts.closeButton is required for accessibility when @canCloseBanner is true.',
        ),
      );
    });

    test('it does not warn when there is no close button', async function (assert) {
      // when
      await render(hbs`<PixBannerAlert>Text</PixBannerAlert>`);

      // then
      assert.false(
        warnStub.calledWith(
          'WARNING: PixBannerAlert: @texts.closeButton is required for accessibility when @canCloseBanner is true.',
        ),
      );
    });
  });
});
