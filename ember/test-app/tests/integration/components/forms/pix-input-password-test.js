import { render } from '@1024pix/ember-testing-library';
import { click } from '@ember/test-helpers';
import { hbs } from 'ember-cli-htmlbars';
import { setupRenderingTest } from 'ember-qunit';
import { module, test } from 'qunit';
import sinon from 'sinon';

module('Integration | Component | pix-input-password', function (hooks) {
  setupRenderingTest(hooks);

  const INPUT_SELECTOR = '.pix-input-password input[type=password]';
  const BUTTON_SELECTOR = '.pix-input-password__button';

  test('it should be possible to have an input label', async function (assert) {
    // given & when
    const screen = await render(
      hbs`<PixInputPassword @id='password' @texts={{hash showPassword='Afficher le mot de passe' hidePassword='Masquer le mot de passe'}}><:label>Mot de passe</:label></PixInputPassword>`,
    );

    // then
    assert.ok(screen.getByLabelText('Mot de passe'));
  });

  test('it should be possible to add extra information to input', async function (assert) {
    // given & when
    const screen = await render(
      hbs`<PixInputPassword @id='password' @subLabel='une brève information' @texts={{hash showPassword='Afficher le mot de passe' hidePassword='Masquer le mot de passe'}}><:label>Mot de passe</:label></PixInputPassword>`,
    );

    // then
    assert.ok(screen.getByLabelText('Mot de passe une brève information'));
  });

  test('it should be possible to associate an error message to input', async function (assert) {
    // given & when
    const screen = await render(
      hbs`<PixInputPassword
  @id='password'
  @errorMessage="Un message d'erreur."
  @validationStatus='error'
  @texts={{hash showPassword='Afficher le mot de passe' hidePassword='Masquer le mot de passe'}}
><:label>Mot de passe</:label></PixInputPassword>`,
    );

    // then
    assert.dom(screen.getByText("Un message d'erreur.")).exists();
  });

  test('it is possible to translate the visibility button', async function (assert) {
    // given
    const screen = await render(
      hbs`<PixInputPassword
  @id='password'
  @texts={{hash showPassword='Show password' hidePassword='Hide password'}}
><:label>Password</:label></PixInputPassword>`,
    );

    // when
    await click(screen.getByRole('button', { name: 'Show password' }));

    // then
    assert.dom(screen.getByRole('button', { name: 'Hide password' })).exists();
  });

  test('it should display an input prefix if necessary', async function (assert) {
    // given & when
    await render(
      hbs`<PixInputPassword @id='password' @prefix='A prefix' @texts={{hash showPassword='Afficher le mot de passe' hidePassword='Masquer le mot de passe'}}><:label>Mot de passe</:label></PixInputPassword>`,
    );

    // then
    assert.contains('A prefix');
  });

  test('it should be possible to add more params to input', async function (assert) {
    // given & when
    await render(
      hbs`<PixInputPassword @id='password' @texts={{hash showPassword='Afficher le mot de passe' hidePassword='Masquer le mot de passe'}} autocomplete='off'><:label>Mot de passe</:label></PixInputPassword>`,
    );

    // then
    const selectorElement = this.element.querySelector(INPUT_SELECTOR);
    // TODO: Fix this the next time the file is edited.
    // eslint-disable-next-line qunit/no-assert-equal
    assert.equal(selectorElement.autocomplete, 'off');
  });

  test('it renders PixInputPassword with password visibility button', async function (assert) {
    // given & when
    await render(
      hbs`<PixInputPassword @id='password' @texts={{hash showPassword='Afficher le mot de passe' hidePassword='Masquer le mot de passe'}}><:label>Mot de passe</:label></PixInputPassword>`,
    );

    // then
    const passwordVisibilityButton = this.element.querySelector(BUTTON_SELECTOR);
    assert.dom(passwordVisibilityButton).exists();
  });

  test('it should be possible to track value of input', async function (assert) {
    // given && when
    await render(
      hbs`<PixInputPassword @id='password' @value='pix123' @texts={{hash showPassword='Afficher le mot de passe' hidePassword='Masquer le mot de passe'}}><:label>Mot de passe</:label></PixInputPassword>`,
    );

    // then
    const selectorElement = this.element.querySelector(INPUT_SELECTOR);
    // TODO: Fix this the next time the file is edited.
    // eslint-disable-next-line qunit/no-assert-equal
    assert.equal(selectorElement.value, 'pix123');
  });

  test('it should be possible to make pix input password required', async function (assert) {
    // given & when
    const screen = await render(
      hbs`<PixInputPassword @id='password' @requiredLabel='Champ obligatoire' @texts={{hash showPassword='Afficher le mot de passe' hidePassword='Masquer le mot de passe'}}><:label>Mot de passe</:label></PixInputPassword>`,
    );

    // then
    const requiredPasswordInput = screen.getByLabelText('Mot de passe *');
    assert.dom(requiredPasswordInput).isRequired();
  });

  module('when the password visibility button is clicked', function () {
    test('it should focus on input', async function (assert) {
      // given
      const screen = await render(
        hbs`<PixInputPassword @id='password' @requiredLabel='Champ obligatoire' @texts={{hash showPassword='Afficher le mot de passe' hidePassword='Masquer le mot de passe'}}><:label>Mot de passe</:label></PixInputPassword>`,
      );

      // when
      await click(screen.getByRole('button', { name: 'Afficher le mot de passe' }));

      // then
      assert.dom(screen.getByLabelText('Mot de passe *')).isFocused();
    });
  });

  module('error accessibility', function () {
    test('it links each error message to its own field', async function (assert) {
      // when
      const screen = await render(
        hbs`<PixInputPassword @validationStatus='error' @errorMessage='Première erreur'><:label>Premier</:label></PixInputPassword>
<PixInputPassword @validationStatus='error' @errorMessage='Seconde erreur'><:label>Second</:label></PixInputPassword>`,
      );

      // then
      const first = screen.getByLabelText('Premier');
      const second = screen.getByLabelText('Second');
      assert.dom(first).hasAttribute('aria-invalid', 'true');
      assert.strictEqual(
        document.getElementById(first.getAttribute('aria-describedby')).textContent.trim(),
        'Première erreur',
      );
      assert.strictEqual(
        document.getElementById(second.getAttribute('aria-describedby')).textContent.trim(),
        'Seconde erreur',
      );
    });

    test('it keeps the given description along with the error message', async function (assert) {
      // when
      const screen = await render(
        hbs`<PixInputPassword
  @id='field'
  @describedBy='hint'
  @validationStatus='error'
  @errorMessage='Une erreur'
><:label>Champ</:label></PixInputPassword>`,
      );

      // then
      assert
        .dom(screen.getByLabelText('Champ'))
        .hasAttribute('aria-describedby', 'hint field-error');
    });

    test('it has no error nor required attribute by default', async function (assert) {
      // when
      const screen = await render(hbs`<PixInputPassword><:label>Champ</:label></PixInputPassword>`);

      // then
      const field = screen.getByLabelText('Champ');
      assert.dom(field).doesNotHaveAttribute('aria-invalid');
      assert.dom(field).doesNotHaveAttribute('aria-describedby');
      assert.dom(field).doesNotHaveAttribute('aria-required');
    });
  });

  module('texts warning', function (hooks) {
    let warnStub;

    hooks.beforeEach(function () {
      warnStub = sinon.stub(console, 'warn');
    });

    hooks.afterEach(function () {
      warnStub.restore();
    });

    test('it warns when the visibility button has no texts', async function (assert) {
      // when
      await render(
        hbs`<PixInputPassword @id='password'><:label>Password</:label></PixInputPassword>`,
      );

      // then
      assert.true(
        warnStub.calledWith(
          'WARNING: PixInputPassword: @texts.showPassword and @texts.hidePassword are required for accessibility.',
        ),
      );
    });

    test('it warns when one of the texts is missing', async function (assert) {
      // when
      await render(
        hbs`<PixInputPassword @id='password' @texts={{hash showPassword='Show password'}}><:label>Password</:label></PixInputPassword>`,
      );

      // then
      assert.true(
        warnStub.calledWith(
          'WARNING: PixInputPassword: @texts.showPassword and @texts.hidePassword are required for accessibility.',
        ),
      );
    });

    test('it does not warn when both texts are given', async function (assert) {
      // when
      await render(
        hbs`<PixInputPassword @id='password' @texts={{hash showPassword='Show password' hidePassword='Hide password'}}><:label>Password</:label></PixInputPassword>`,
      );

      // then
      assert.false(
        warnStub.calledWith(
          'WARNING: PixInputPassword: @texts.showPassword and @texts.hidePassword are required for accessibility.',
        ),
      );
    });
  });
});
