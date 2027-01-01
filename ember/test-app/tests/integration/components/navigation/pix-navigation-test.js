import { render, within } from '@1024pix/ember-testing-library';
import { click, focus, settled, triggerKeyEvent } from '@ember/test-helpers';
import userEvent from '@testing-library/user-event';
import { hbs } from 'ember-cli-htmlbars';
import { setupRenderingTest } from 'ember-qunit';
import { module, test } from 'qunit';

const texts = {
  openMenu: 'open',
  closeMenu: 'close',
  mainNavigation: 'label',
  expandNavigation: 'Revenir à la largeur initiale du menu de navigation',
  shrinkNavigation: 'Réduire la largeur du menu de navigation',
};

module('Integration | Component | pix-navigation', function (hooks) {
  setupRenderingTest(hooks);

  hooks.beforeEach(function () {
    this.set('texts', texts);
  });

  module('Desktop', function () {
    test('it renders a labelled navigation and leaves the aside to PixAppLayout', async function (assert) {
      // when
      const screen = await render(hbs`<PixNavigation @texts={{this.texts}} />`);

      // then
      assert.dom(screen.getByRole('navigation', { name: 'label' })).exists();
      assert.dom(screen.queryByRole('complementary')).doesNotExist();
    });

    test('it renders content in the header', async function (assert) {
      // when
      const screen = await render(hbs`<PixNavigation @texts={{this.texts}}>
  <:brand>
    <svg role='img'><title>logo</title></svg>
  </:brand>
</PixNavigation>`);
      const header = screen.getByRole('banner');

      // then
      assert.ok(within(header).getByRole('img', { name: 'logo' }));
    });

    test('it renders content in the navigation', async function (assert) {
      // when
      const screen = await render(hbs`<PixNavigation @texts={{this.texts}}>
  <:navElements>
    <a href='toto'>mon lien</a>
  </:navElements>
</PixNavigation>`);
      const navBar = screen.getByRole('navigation', { name: 'label' });

      // then
      assert.ok(within(navBar).getByRole('link', { name: 'mon lien' }));
    });

    test('it renders content in the footer', async function (assert) {
      // when
      const screen = await render(hbs`<PixNavigation @texts={{this.texts}}>
  <:footer>
    <a href='toto'>mon lien</a>
  </:footer>
</PixNavigation>`);
      const footer = screen.getByRole('contentinfo');

      // then
      assert.ok(within(footer).getByRole('link', { name: 'mon lien' }));
    });

    test('it hides the burger menu', async function (assert) {
      // when
      const screen = await render(hbs`<PixNavigation @texts={{this.texts}} />`);
      assert.notOk(screen.queryByRole('button', { name: 'open' }));
    });

    module('when navigation can be shrink', function () {
      test(`should display the button`, async function (assert) {
        // given
        const shrinkNavigationService = this.owner.lookup('service:shrinkNavigationService');
        shrinkNavigationService.canNavigationBeShrunk = true;

        // when
        const screen = await render(hbs`<PixNavigation @texts={{this.texts}} />`);

        // then
        assert
          .dom(screen.getByRole('button', { name: 'Réduire la largeur du menu de navigation' }))
          .exists();
      });

      test(`should hide the button when @displayShrunkNavigationButton is false`, async function (assert) {
        // given
        const shrinkNavigationService = this.owner.lookup('service:shrinkNavigationService');
        shrinkNavigationService.canNavigationBeShrunk = true;

        // when
        const screen = await render(
          hbs`<PixNavigation @texts={{this.texts}} @displayShrunkNavigationButton={{false}} />`,
        );

        // then
        assert
          .dom(screen.queryByRole('button', { name: 'Réduire la largeur du menu de navigation' }))
          .doesNotExist();
      });

      module(`when the shrink button is clicked`, function () {
        test(`should display an other aria label`, async function (assert) {
          // given
          const shrinkNavigationService = this.owner.lookup('service:shrinkNavigationService');
          shrinkNavigationService.canNavigationBeShrunk = true;

          // when
          const screen = await render(hbs`<PixNavigation @texts={{this.texts}} />`);
          await click(
            screen.getByRole('button', { name: 'Réduire la largeur du menu de navigation' }),
          );

          // then
          assert
            .dom(
              screen.getByRole('button', {
                name: 'Revenir à la largeur initiale du menu de navigation',
              }),
            )
            .exists();
        });

        test(`should hide footer elements except the navigation button`, async function (assert) {
          // given
          const shrinkNavigationService = this.owner.lookup('service:shrinkNavigationService');
          shrinkNavigationService.canNavigationBeShrunk = true;
          this.set('triggerAction', () => {});

          // when
          const screen = await render(
            hbs`<PixNavigation @texts={{this.texts}}>
  <:footer>
    <p>
      Martin Dupond
    </p>
    <PixNavigationButton @icon='power' @triggerAction={{this.triggerAction}}>Se déconnecter</PixNavigationButton>
  </:footer>
</PixNavigation>`,
          );

          await click(
            screen.getByRole('button', { name: 'Réduire la largeur du menu de navigation' }),
          );

          // then
          assert.dom(screen.getByText('Martin Dupond')).isNotVisible();
          assert.dom(screen.getByText('Se déconnecter')).isVisible();
        });
      });
    });
  });

  module('Mobile', function () {
    module('when a button is disabled on menu', function () {
      test('it should not close the menu when clicking on this button', async function (assert) {
        // given
        const disabledButtonLabel = 'bouton désactivé';
        this.set('label', disabledButtonLabel);

        // when
        const screen = await render(
          hbs`<PixNavigation @texts={{this.texts}}>
  <:navElements>
    <PixButton
      aria-disabled='true'
      @iconBefore='cancel'
      @isDisabled={{true}}
      @variant='primary'
    ><span>{{this.label}}</span></PixButton>
  </:navElements>
</PixNavigation>`,
        );

        const openMenuButton = screen.getByText('open').closest('button');

        await click(openMenuButton);

        const spanElement = screen.getByText(this.label);
        await click(spanElement);

        // then
        assert.ok(screen.queryByText('close'));
      });
    });

    test('it should announce whether the menu is opened', async function (assert) {
      // given
      const screen = await render(hbs`<PixNavigation @texts={{this.texts}} />`);
      const menuButton = screen.getByText('open').closest('button');
      assert.dom(menuButton).hasAttribute('aria-expanded', 'false');

      // when
      await click(menuButton);

      // then
      assert.dom(menuButton).hasAttribute('aria-expanded', 'true');
    });

    test('it should close the menu with the escape key and focus its button', async function (assert) {
      // given
      const screen = await render(
        hbs`<PixNavigation @texts={{this.texts}}>
  <:navElements>
    <PixNavigationButton @icon='power' @step='upcoming'>Étape à venir</PixNavigationButton>
  </:navElements>
</PixNavigation>`,
      );
      const menuButton = screen.getByText('open').closest('button');
      // Tests run on a large screen, where this button is hidden and cannot be focused.
      menuButton.parentElement.style.display = 'block';
      await click(menuButton);
      const link = screen.getByText('Étape à venir').closest('a');
      await focus(link);

      // when
      await triggerKeyEvent(link, 'keyup', 'Escape');

      // then
      assert.dom(menuButton).hasAttribute('aria-expanded', 'false');
      assert.dom(menuButton).isFocused();
    });

    test('it should first close an opened PixStructureSwitcher with the escape key', async function (assert) {
      // given
      this.structures = [{ value: '1', label: 'Structure 1' }];
      this.onChange = () => {};
      const screen = await render(
        hbs`<PixNavigation @texts={{this.texts}}>
  <:footer>
    <PixStructureSwitcher
      @label='Structures'
      @value='1'
      @structures={{this.structures}}
      @onChange={{this.onChange}}
    />
  </:footer>
</PixNavigation>`,
      );
      const menuButton = screen.getByText('open').closest('button');
      await click(menuButton);
      const switcherButton = screen.getByText('Structures', { selector: 'button' });
      await click(switcherButton);
      assert.dom(switcherButton).hasAttribute('aria-expanded', 'true');

      // when / then
      await triggerKeyEvent(switcherButton, 'keyup', 'Escape');
      assert.dom(switcherButton).hasAttribute('aria-expanded', 'false');
      assert.dom(menuButton).hasAttribute('aria-expanded', 'true');

      await triggerKeyEvent(switcherButton, 'keyup', 'Escape');
      assert.dom(menuButton).hasAttribute('aria-expanded', 'false');
    });

    test('it should not move the focus with the escape key when the menu is closed', async function (assert) {
      // given
      const screen = await render(
        hbs`<PixNavigation @texts={{this.texts}}>
  <:navElements><a href='/toto'>mon lien</a></:navElements>
</PixNavigation>`,
      );
      const link = screen.getByText('mon lien');
      await focus(link);

      // when
      await triggerKeyEvent(link, 'keyup', 'Escape');

      // then
      assert.dom(link).isFocused();
    });

    module('when the menu is opened', function (hooks) {
      hooks.beforeEach(async function () {
        this.screen = await render(
          hbs`<PixNavigation @texts={{this.texts}}>
  <:brand><a href='/accueil'>Accueil</a></:brand>
  <:navElements><a href='#toto'>mon lien</a></:navElements>
  <:footer>
    <button type='button'>dernier</button>
    <button type='button' disabled>désactivé</button>
  </:footer>
</PixNavigation>
<a href='/page'>dans la page</a>`,
        );
        this.menuButton = this.screen.getByText('open').closest('button');
        // Tests run on a large screen, where this button is hidden and cannot be focused.
        this.menuButton.parentElement.style.display = 'block';
        await click(this.menuButton);
      });

      test('it should keep the focus inside', async function (assert) {
        // given
        const first = this.screen.getByText('Accueil');
        const last = this.screen.getByText('dernier');

        // when / then
        await focus(last);
        await userEvent.tab();
        assert.dom(first).isFocused();

        await userEvent.tab({ shift: true });
        assert.dom(last).isFocused();
      });

      test('it should let the focus leave when the menu button is hidden', async function (assert) {
        // given
        this.menuButton.parentElement.style.display = 'none';
        await focus(this.screen.getByText('dernier'));

        // when
        await userEvent.tab();

        // then
        assert.dom(this.screen.getByText('dans la page')).isFocused();
      });

      test('it should focus the menu button once an entry is chosen', async function (assert) {
        // given
        const link = this.screen.getByText('mon lien');
        await focus(link);

        // when
        await click(link);

        // then
        assert.dom(this.menuButton).hasAttribute('aria-expanded', 'false');
        assert.dom(this.menuButton).isFocused();
      });

      test('it should not take the focus back from the page', async function (assert) {
        // given
        const pageLink = this.screen.getByText('dans la page');
        await focus(pageLink);

        // when
        this.owner.lookup('service:router').trigger('routeDidChange');
        await settled();

        // then
        assert.dom(this.menuButton).hasAttribute('aria-expanded', 'false');
        assert.dom(pageLink).isFocused();
      });
    });

    test('it should close the menu on route change', async function (assert) {
      // given
      const router = this.owner.lookup('service:router');

      const screen = await render(hbs`<PixNavigation @texts={{this.texts}} />`);

      // when
      const openMenuButton = screen.getByText('open').closest('button');
      await click(openMenuButton);

      router.trigger('routeDidChange');
      await settled();

      // then
      assert.ok(screen.getByText('open').closest('button'));
      assert.notOk(screen.queryByText('close'));
    });
  });
});
