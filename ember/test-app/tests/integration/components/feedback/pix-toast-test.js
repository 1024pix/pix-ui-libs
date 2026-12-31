import { render } from '@1024pix/ember-testing-library';
import { click } from '@ember/test-helpers';
import { hbs } from 'ember-cli-htmlbars';
import { setupRenderingTest } from 'ember-qunit';
import { module, test } from 'qunit';
import sinon from 'sinon';

module('Integration | Component | toast', function (hooks) {
  setupRenderingTest(hooks);

  let message, toast;

  hooks.beforeEach(function () {
    message = 'message';

    toast = {
      message,
      type: 'success',
    };

    this.set('toast', toast);
    this.set('texts', { closeButton: 'Fermer la notification' });
  });
  test('renders a component with a container, an icon, a message and a "close" icon button', async function (assert) {
    // when
    const screen = await render(hbs`<PixToast @toast={{this.toast}} @texts={{this.texts}} />`);

    // then
    const icons = await screen.getAllByRole('img', { hidden: true });

    assert.dom(screen.getByRole('status')).exists();
    assert.dom(screen.queryByText(message)).exists();
    assert.dom(screen.getByRole('button', { name: 'Fermer la notification' })).exists();
    assert.strictEqual(icons.length, 2);
  });

  module('when user clicks on "close" icon button', function () {
    test('it calls toast service "removeNotification" method', async function (assert) {
      // given
      const pixToastService = this.owner.lookup('service:pixToast');
      pixToastService.removeNotification = sinon.stub();

      // when
      const screen = await render(hbs`<PixToast @toast={{this.toast}} @texts={{this.texts}} />`);
      await click(screen.getByRole('button'));

      // then
      sinon.assert.calledOnceWithExactly(pixToastService.removeNotification, toast);
      assert.ok(true);
    });
  });

  test('it is announced as an alert when it is an error', async function (assert) {
    // given
    this.set('toast', { message, type: 'error' });

    // when
    const screen = await render(hbs`<PixToast @toast={{this.toast}} @texts={{this.texts}} />`);

    // then
    assert.dom(screen.getByRole('alert')).exists();
    assert.dom(screen.queryByRole('status')).doesNotExist();
  });

  test('it should warn when @texts.closeButton is missing', async function (assert) {
    // given
    const warnStub = sinon.stub(console, 'warn');

    // when
    try {
      await render(hbs`<PixToast @toast={{this.toast}} />`);
    } finally {
      warnStub.restore();
    }

    // then
    assert.ok(
      warnStub.calledWithExactly(
        'WARNING: PixToastContainer: @texts.closeButton is required for accessibility.',
      ),
    );
  });
});
