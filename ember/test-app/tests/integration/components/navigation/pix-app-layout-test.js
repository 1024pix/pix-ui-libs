import { render, within } from '@1024pix/ember-testing-library';
import { hbs } from 'ember-cli-htmlbars';
import { setupRenderingTest } from 'ember-qunit';
import { module, test } from 'qunit';
import sinon from 'sinon';

module('Integration | Component | pix-app-layout', function (hooks) {
  setupRenderingTest(hooks);
  ['orga', 'default', 'certif', 'admin', 'modulix', 'primary-light'].forEach(function (variant) {
    test(`it add the correct className from ${variant}`, async function (assert) {
      // when
      this.variant = variant;
      await render(
        hbs`<PixAppLayout @variant={{this.variant}}><:main>Hello</:main></PixAppLayout>`,
      );
      // then
      assert.strictEqual(
        this.element.querySelector('.pix-app-layout').classList.value,
        `pix-app-layout pix-app-layout--${variant}`,
      );
    });
  });

  [
    { arg: 'hideNavBar', className: 'pix-app-layout--without-navigation' },
    { arg: 'hideFooter', className: 'pix-app-layout--without-footer' },
    { arg: 'isFullWidth', className: 'pix-app-layout--full-width' },
  ].forEach(function ({ arg, className }) {
    test(`it only adds ${className} when @${arg} is true`, async function (assert) {
      // given
      this.layoutArgs = { [arg]: true };

      // when
      await render(
        hbs`<PixAppLayout
  @hideNavBar={{this.layoutArgs.hideNavBar}}
  @hideFooter={{this.layoutArgs.hideFooter}}
  @isFullWidth={{this.layoutArgs.isFullWidth}}
><:main>Hello</:main></PixAppLayout>`,
      );

      // then
      assert.strictEqual(
        this.element.querySelector('.pix-app-layout').className.trim(),
        `pix-app-layout pix-app-layout--primary ${className}`,
      );
    });
  });

  test('it displays navigation, main and footer by default', async function (assert) {
    // when
    const screen = await render(
      hbs`<PixAppLayout>
  <:navigation>Menu</:navigation>
  <:main>Contenu</:main>
  <:footer>Mentions</:footer>
</PixAppLayout>`,
    );

    // then
    assert.dom(screen.getByText('Menu')).isVisible();
    assert.dom(screen.getByRole('main')).hasText('Contenu');
    assert.dom(screen.getByRole('contentinfo')).hasText('Mentions');
  });

  test('it renders the header before the main content', async function (assert) {
    // when
    const screen = await render(
      hbs`<PixAppLayout>
  <:header>En-tête</:header>
  <:main>Contenu</:main>
</PixAppLayout>`,
    );

    // then
    const header = screen.getByRole('banner');
    assert.dom(header).hasText('En-tête');
    assert.strictEqual(header.closest('main'), null);
    assert.strictEqual(header.nextElementSibling, screen.getByRole('main'));
  });

  test('it does not render the header when @hideHeader is true', async function (assert) {
    // when
    const screen = await render(
      hbs`<PixAppLayout @hideHeader={{true}}>
  <:header>En-tête</:header>
  <:main>Contenu</:main>
</PixAppLayout>`,
    );

    // then
    assert.dom(screen.queryByRole('banner')).doesNotExist();
  });

  test('it renders the navigation in a single complementary landmark', async function (assert) {
    // given
    this.navigationTexts = {
      openMenu: 'Ouvrir',
      closeMenu: 'Fermer',
      mainNavigation: 'Principale',
    };

    // when
    const screen = await render(
      hbs`<PixAppLayout>
  <:navigation><PixNavigation @texts={{this.navigationTexts}} /></:navigation>
</PixAppLayout>`,
    );

    // then
    const sidebar = screen.getByRole('complementary');
    assert.dom(within(sidebar).getByRole('navigation', { name: 'Principale' })).exists();
    // An aside nested in one of these tags loses its landmark role.
    assert.strictEqual(sidebar.closest('section, article, main, nav'), null);
  });

  module('skip links', function (hooks) {
    hooks.beforeEach(function () {
      this.texts = { skipToContent: 'Aller au contenu', skipToFooter: 'Aller au bas de page' };
    });

    test('it starts with links to the content and the footer', async function (assert) {
      // when
      const screen = await render(
        hbs`<PixAppLayout @texts={{this.texts}}>
  <:navigation><a href='/menu'>Menu</a></:navigation>
  <:main>Contenu</:main>
  <:footer>Mentions</:footer>
</PixAppLayout>`,
      );

      // then
      const [contentLink, footerLink] = screen.getAllByRole('link');
      assert.dom(contentLink).hasText('Aller au contenu');
      assert.dom(contentLink).hasAttribute('href', '#main');
      assert.dom(screen.getByRole('main')).hasAttribute('id', 'main');
      assert.dom(footerLink).hasText('Aller au bas de page');
      assert.dom(footerLink).hasAttribute('href', '#footer');
      assert.dom(screen.getByRole('contentinfo')).hasAttribute('id', 'footer');
    });

    test('it does not link to a hidden footer', async function (assert) {
      // when
      const screen = await render(
        hbs`<PixAppLayout @texts={{this.texts}} @hideFooter={{true}}>
  <:main>Contenu</:main>
  <:footer>Mentions</:footer>
</PixAppLayout>`,
      );

      // then
      assert.dom(screen.getByRole('link', { name: 'Aller au contenu' })).exists();
      assert.dom(screen.queryByRole('link', { name: 'Aller au bas de page' })).doesNotExist();
    });

    test('it does not link to a missing footer', async function (assert) {
      // when
      const screen = await render(
        hbs`<PixAppLayout @texts={{this.texts}}><:main>Contenu</:main></PixAppLayout>`,
      );

      // then
      assert.dom(screen.queryByRole('link', { name: 'Aller au bas de page' })).doesNotExist();
    });

    test('it does not display links without label, and warns about them', async function (assert) {
      // given
      const warnStub = sinon.stub(console, 'warn');

      // when
      const screen = await render(
        hbs`<PixAppLayout><:main>Contenu</:main><:footer>Mentions</:footer></PixAppLayout>`,
      );

      // then
      assert.dom(screen.queryByRole('link')).doesNotExist();
      const warnings = warnStub.args.flat().join();
      assert.true(warnings.includes('@texts.skipToContent is required'));
      assert.true(warnings.includes('@texts.skipToFooter is required'));
    });

    test('it does not warn about the footer link when the footer is hidden', async function (assert) {
      // given
      const warnStub = sinon.stub(console, 'warn');

      // when
      await render(
        hbs`<PixAppLayout @hideFooter={{true}}><:main>Contenu</:main><:footer>Mentions</:footer></PixAppLayout>`,
      );

      // then
      assert.false(warnStub.args.flat().join().includes('@texts.skipToFooter is required'));
    });
  });

  test('it does not render empty landmarks for missing blocks', async function (assert) {
    // when
    const screen = await render(hbs`<PixAppLayout><:main>Contenu</:main></PixAppLayout>`);

    // then
    assert.dom(screen.getByRole('main')).exists();
    assert.dom(screen.queryByRole('complementary')).doesNotExist();
    assert.dom(screen.queryByRole('banner')).doesNotExist();
    assert.dom(screen.queryByRole('contentinfo')).doesNotExist();
  });

  test('it hides navigation and footer but keeps main', async function (assert) {
    // when
    const screen = await render(
      hbs`<PixAppLayout @hideNavBar={{true}} @hideFooter={{true}}>
  <:navigation>Menu</:navigation>
  <:main>Contenu</:main>
  <:footer>Mentions</:footer>
</PixAppLayout>`,
    );

    // then
    assert.dom(screen.getByText('Menu')).isNotVisible();
    assert.dom(screen.queryByRole('contentinfo')).doesNotExist();
    assert.dom(screen.getByRole('main')).isVisible();
  });

  module('when variant is admin', function () {
    test(`should canNavigationBeShrunk from shrinkNavigationService set to true`, async function (assert) {
      // given
      const shrinkNavigationService = this.owner.lookup('service:shrinkNavigationService');

      // when
      this.variant = 'admin';
      await render(
        hbs`<PixAppLayout @variant={{this.variant}}><:main>Hello</:main></PixAppLayout>`,
      );

      // then
      assert.true(shrinkNavigationService.canNavigationBeShrunk);
    });
  });
});
