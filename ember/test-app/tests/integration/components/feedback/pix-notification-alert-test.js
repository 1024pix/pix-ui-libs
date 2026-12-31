import { render } from '@1024pix/ember-testing-library';
import { hbs } from 'ember-cli-htmlbars';
import { setupRenderingTest } from 'ember-qunit';
import { module, test } from 'qunit';

module('Integration | Component | pixNotificationAlert', function (hooks) {
  setupRenderingTest(hooks);

  test('it renders the given content', async function (assert) {
    // given & when
    await render(hbs`<PixNotificationAlert>Message text</PixNotificationAlert>`);

    // then
    assert.contains('Message text');
  });

  test('it renders with the given type', async function (assert) {
    // given & when
    await render(hbs`<PixNotificationAlert @type='info' />`);

    // then
    const pixNotificationAlertElement = this.element.querySelector('.pix-notification-alert');
    // TODO: Fix this the next time the file is edited.
    // eslint-disable-next-line qunit/no-assert-equal
    assert.equal(
      pixNotificationAlertElement.classList.toString(),
      'pix-notification-alert pix-notification-alert--info',
    );
  });

  test('it renders with attributes override', async function (assert) {
    // given & when
    await render(hbs`<PixNotificationAlert aria-label='world' />`);

    // then
    const pixNotificationAlertElement = this.element.querySelector('.pix-notification-alert');
    // TODO: Fix this the next time the file is edited.
    // eslint-disable-next-line qunit/no-assert-equal
    assert.equal(pixNotificationAlertElement.getAttribute('aria-label'), 'world');
  });

  test('it renders with an icon', async function (assert) {
    // given & when
    const screen = await render(hbs`<PixNotificationAlert @withIcon='true' />`);

    // then
    const icon = screen.getByRole('img', { hidden: true });

    assert.true(icon.innerHTML.includes('info'));
  });

  test('it renders with a warning icon for warning type', async function (assert) {
    // given & when
    const screen = await render(hbs`<PixNotificationAlert @type='warning' @withIcon='true' />`);

    // then
    const icon = screen.getByRole('img', { hidden: true });

    assert.true(icon.innerHTML.includes('#warning'));
  });

  test('it renders with a success icon for success type', async function (assert) {
    // given & when
    const screen = await render(hbs`<PixNotificationAlert @type='success' @withIcon='true' />`);

    // then
    const icon = screen.getByRole('img', { hidden: true });

    assert.true(icon.innerHTML.includes('#checkCircle'));
  });

  test('it renders with a alert icon for error type', async function (assert) {
    // given & when
    const screen = await render(hbs`<PixNotificationAlert @type='error' @withIcon='true' />`);

    // then
    const icon = screen.getByRole('img', { hidden: true });

    assert.true(icon.innerHTML.includes('#error'));
  });

  ['communication', 'communication-certif', 'communication-orga'].forEach((type) => {
    test(`it renders with a "campaign" icon for ${type} type`, async function (assert) {
      // given
      this.set('type', type);

      // when
      const screen = await render(
        hbs`<PixNotificationAlert @type={{this.type}} @withIcon='true' />`,
      );

      // then
      const icon = screen.getByRole('img', { hidden: true });
      const container = screen.getByRole('status');

      assert.true(icon.innerHTML.includes('#campaign'));
      assert.true(container.classList.contains(`pix-notification-alert--${type}`));
    });
  });

  [undefined, 'success', 'warning', 'communication'].forEach(function (type) {
    test(`it is announced as a status when the type is ${type}`, async function (assert) {
      // given
      this.type = type;

      // when
      const screen = await render(
        hbs`<PixNotificationAlert @type={{this.type}}>Message</PixNotificationAlert>`,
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
    const screen = await render(
      hbs`<PixNotificationAlert @type={{this.type}}>Message</PixNotificationAlert>`,
    );

    // then
    assert.dom(screen.getByRole('alert')).containsText('Message');
  });

  test('it is possible to override the role', async function (assert) {
    // when
    const screen = await render(
      hbs`<PixNotificationAlert role='alert'>Message</PixNotificationAlert>`,
    );

    // then
    assert.dom(screen.getByRole('alert')).exists();
  });
});
