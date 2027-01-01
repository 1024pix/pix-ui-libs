import { render } from '@1024pix/ember-testing-library';
import { hbs } from 'ember-cli-htmlbars';
import { setupRenderingTest } from 'ember-qunit';
import { module, test } from 'qunit';
import sinon from 'sinon';

module('Integration | Component | pix-gauge', function (hooks) {
  setupRenderingTest(hooks);

  module('@label', function (hooks) {
    let warnStub;

    hooks.beforeEach(function () {
      warnStub = sinon.stub(console, 'warn');
    });

    hooks.afterEach(function () {
      warnStub.restore();
    });

    test('it warns when @label is missing', async function (assert) {
      // when
      await render(hbs`<PixGauge @reachedLevel={{1}} @maxLevel={{3}} />`);

      // then
      assert.ok(warnStub.calledWithExactly('WARNING: PixGauge: @label must be defined'));
    });

    test('it does not warn when @label is defined', async function (assert) {
      // when
      await render(hbs`<PixGauge @label='Niveau atteint' @reachedLevel={{1}} @maxLevel={{3}} />`);

      // then
      assert.notOk(warnStub.calledWithExactly('WARNING: PixGauge: @label must be defined'));
    });
  });

  module('@reachedLevel and @maxLevel', function (hooks) {
    const reachedLevelWarning = 'WARNING: PixGauge: @reachedLevel must be between 0 and 8';
    const maxLevelWarning = 'WARNING: PixGauge: @maxLevel must be between 1 and 8';
    let warnStub;

    hooks.beforeEach(function () {
      warnStub = sinon.stub(console, 'warn');
    });

    hooks.afterEach(function () {
      warnStub.restore();
    });

    test('it does not warn when levels are within range', async function (assert) {
      // when
      await render(hbs`<PixGauge @label='Niveau atteint' @reachedLevel={{0}} @maxLevel={{8}} />`);

      // then
      assert.notOk(warnStub.calledWithExactly(reachedLevelWarning));
      assert.notOk(warnStub.calledWithExactly(maxLevelWarning));
    });

    test('it warns when levels are above range', async function (assert) {
      // when
      await render(hbs`<PixGauge @label='Niveau atteint' @reachedLevel={{9}} @maxLevel={{9}} />`);

      // then
      assert.ok(warnStub.calledWithExactly(reachedLevelWarning));
      assert.ok(warnStub.calledWithExactly(maxLevelWarning));
    });

    test('it warns when levels are below range', async function (assert) {
      // when
      await render(hbs`<PixGauge @label='Niveau atteint' @reachedLevel={{-1}} @maxLevel={{0}} />`);

      // then
      assert.ok(warnStub.calledWithExactly(reachedLevelWarning));
      assert.ok(warnStub.calledWithExactly(maxLevelWarning));
    });
  });

  module('values', function () {
    test('it exposes the levels to screen readers', async function (assert) {
      // when
      const screen = await render(
        hbs`<PixGauge @label='Niveau atteint' @reachedLevel={{4.23}} @maxLevel={{6}} />`,
      );

      // then
      const gauge = screen.getByRole('meter', { name: 'Niveau atteint' });
      assert.dom(gauge).hasAttribute('aria-valuenow', '4.2');
      assert.dom(gauge).hasAttribute('aria-valuemin', '0');
      assert.dom(gauge).hasAttribute('aria-valuemax', '6');
    });

    test('it exposes 0 when no level is reached', async function (assert) {
      // when
      const screen = await render(
        hbs`<PixGauge @label='Aucun niveau' @maxLevel='7' @hideValues={{true}} />`,
      );

      // then
      assert
        .dom(screen.getByRole('meter', { name: 'Aucun niveau' }))
        .hasAttribute('aria-valuenow', '0');
    });
  });

  module('Big mode', function () {
    test('it renders the correct visual for average and max levels', async function (assert) {
      // when
      const screen = await render(
        hbs`<PixGauge
  @label='Niveau atteint de 1 sur un niveau maximum atteignable de 3'
  @reachedLevel={{1}}
  @maxLevel={{3}}
  @stepLabels={{array 'Novice' 'Intermédiaire' 'Avancé' 'Expert'}}
/>`,
      );

      const generalGauge = screen.getByRole('meter', {
        name: /Niveau atteint de 1 sur un niveau maximum atteignable de 3/,
      });
      const reachedLevelTextElement = screen.getByText('1');
      const maxLevelTextElement = screen.getByText('3');

      // then
      assert.ok(generalGauge);
      assert.ok(reachedLevelTextElement);
      assert.ok(maxLevelTextElement);
    });

    test('it does not render mean level bar when average level is between 0 and 0.25', async function (assert) {
      // when
      const screen = await render(
        hbs`<PixGauge
  @label='Niveau atteint de ...
  sur un niveau maximum atteignable de ...'
  @reachedLevel={{0.57}}
  @maxLevel={{3}}
  @stepLabels={{array 'Novice' 'Intermédiaire' 'Avancé' 'Expert'}}
/>`,
      );
      // then
      assert.notOk(screen.queryByText('1'));
    });

    test('it renders the content of the labels and of the separators if isSmall prop is not filled in', async function (assert) {
      // when
      const screen = await render(
        hbs`<PixGauge
  @label='Niveau atteint de ...
  sur un niveau maximum atteignable de ...'
  @reachedLevel={{1}}
  @maxLevel={{3}}
  @stepLabels={{array 'Novice' 'Intermédiaire' 'Avancé' 'Expert'}}
/>`,
      );
      // then
      assert.ok(screen.queryByText('Novice'));
      assert.ok(screen.queryByText('Intermédiaire'));
      assert.ok(screen.queryByText('Avancé'));
      assert.ok(screen.queryByText('Expert'));
    });
    test('it hide values when hideValues is true', async function (assert) {
      // when
      const screen = await render(
        hbs`<PixGauge
  @label='Niveau atteint de ...
  sur un niveau maximum atteignable de ...'
  @reachedLevel={{1}}
  @maxLevel={{3}}
  @hideValues={{true}}
  @stepLabels={{array 'Novice' 'Intermédiaire' 'Avancé' 'Expert'}}
/>`,
      );
      // then
      assert.notOk(screen.queryByLabelText('1'));
      assert.notOk(screen.queryByLabelText('3'));
    });

    test('it does not set a viewBox', async function (assert) {
      // when
      const screen = await render(
        hbs`<PixGauge @label='Niveau atteint' @reachedLevel={{1}} @maxLevel={{3}} />`,
      );

      // then
      assert.dom(screen.getByRole('meter')).doesNotHaveAttribute('viewBox');
    });
  });
  module('Small mode', function () {
    test('it renders the correct visual for average and max levels', async function (assert) {
      // when
      const screen = await render(
        hbs`<PixGauge
  @label='Niveau atteint de 1 sur un niveau maximum atteignable de 3'
  @reachedLevel={{1}}
  @maxLevel={{3}}
  @stepLabels={{array 'Novice' 'Intermédiaire' 'Avancé' 'Expert'}}
/>`,
      );

      const generalGauge = screen.getByRole('meter', {
        name: /Niveau atteint de 1 sur un niveau maximum atteignable de 3/,
      });
      const reachedLevelTextElement = screen.getByText('1');
      const maxLevelTextElement = screen.getByText('3');

      // then
      assert.ok(generalGauge);
      assert.ok(reachedLevelTextElement);
      assert.ok(maxLevelTextElement);
    });

    test('it renders the mean level bar when average level is lesser than 0', async function (assert) {
      // when
      const screen = await render(
        hbs`<PixGauge @isSmall={{true}} @reachedLevel={{0.75}} @maxLevel={{3}} />`,
      );
      // then
      assert.ok(screen.queryByText('0.8'));
    });

    test('it does not renders content of the labels and the separators if hideValues is true', async function (assert) {
      // when
      const screen = await render(
        hbs`<PixGauge
  @hideValues={{true}}
  @isSmall={{true}}
  @reachedLevel={{1}}
  @maxLevel={{3}}
  @stepLabels={{array 'novice' 'expert'}}
/>`,
      );
      // then
      assert.notOk(screen.queryByText('1'));
      assert.notOk(screen.queryByText('3'));
      assert.notOk(screen.queryByLabelText('novice'));
      assert.notOk(screen.queryByLabelText('expert'));
    });

    test('it sets a numeric viewBox', async function (assert) {
      // when
      const screen = await render(
        hbs`<PixGauge @label='Niveau atteint' @isSmall={{true}} @reachedLevel={{1}} @maxLevel={{3}} />`,
      );

      // then
      assert.dom(screen.getByRole('meter')).hasAttribute('viewBox', '0 22 200 32');
    });
  });
});
