import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { Addon } from '@embroider/addon-dev/rollup';
import { babel } from '@rollup/plugin-babel';

import { publishedSources } from './rollup-plugin-published-sources.mjs';
import { stylesAssets } from './rollup-plugin-styles-assets.mjs';

const addon = new Addon({
  srcDir: 'src',
  destDir: 'dist',
});

const rootDirectory = dirname(fileURLToPath(import.meta.url));
const babelConfig = resolve(rootDirectory, './babel.publish.config.cjs');
// Resolved through the workspace devDependency rather than a relative path, so
// pnpm knows this package embeds the styles (build order, `--filter`, and the
// changeset check in scripts/check-styles-changeset).
const stylesRoot = dirname(
  createRequire(import.meta.url).resolve('@1024pix/nebulix-styles/package.json'),
);

export default {
  // This provides defaults that work well alongside `publicEntrypoints` below.
  // You can augment this if you need to.
  output: addon.output(),

  plugins: [
    // These are the modules that users should be able to import from your
    // addon. Anything not listed here may get optimized away.
    // By default all your JavaScript modules (**/*.js) will be importable.
    // But you are encouraged to tweak this to only cover the modules that make
    // up your addon's public API. Also make sure your package.json#exports
    // is aligned to the config here.
    // See https://github.com/embroider-build/embroider/blob/main/docs/v2-faq.md#how-can-i-define-the-public-exports-of-my-addon
    addon.publicEntrypoints(['index.js', '**/*.js']),

    // These are the modules that should get reexported into the traditional
    // "app" tree. Things in here should also be in publicEntrypoints above, but
    // not everything in publicEntrypoints necessarily needs to go here.
    addon.appReexports(['components/**/*.js', 'modifiers/**/*.js', 'services/**/*.js'], {
      // Components are grouped in subfolders (actions/, forms/, ...) purely
      // for readability. The classic resolver looks components up by a flat
      // name, so `<PixBlock>` must not become `<Layout::PixBlock>` in
      // consuming apps.
      mapFilename: (fileName) => fileName.replace(/^components\/[^/]+\//, 'components/'),
    }),

    // Follow the V2 Addon rules about dependencies. Your code can import from
    // `dependencies` and `peerDependencies` as well as standard Ember-provided
    // package names.
    addon.dependencies(),

    // This babel config should *not* apply presets or compile away ES modules.
    // It exists only to provide development niceties for you, like automatic
    // template colocation.
    //
    // By default, this will load the actual babel config from the file
    // babel.config.json.
    babel({
      extensions: ['.js', '.gjs'],
      babelHelpers: 'bundled',
      configFile: babelConfig,
    }),

    // Ensure that standalone .hbs files are properly integrated as Javascript.
    addon.hbs(),

    // Ensure that .gjs files are properly integrated as Javascript
    addon.gjs(),

    // addons are allowed to contain imports of .css files, which we want rollup
    // to leave alone and keep in the published output.
    addon.keepAssets(['**/*.css', '**/*.scss']),

    // The Sass lives in @1024pix/nebulix-styles and is invisible to rollup's
    // module graph, so it is copied over explicitly to keep `dist/styles` as
    // the load path consumers already use. See the plugin for why
    // `publicEntrypoints` cannot do this.
    publishedSources({ srcDir: join(stylesRoot, 'src') }),

    // Fonts and the icon sprite are served at a stable absolute URL rather than
    // bundled: Sass reached through `loadPaths` keeps its `url()` verbatim, so
    // a relative path would never resolve in the consuming app. They keep the
    // `/@1024pix/nebulix-ember/…` URLs they had before the styles moved to
    // @1024pix/nebulix-styles: `_fonts.scss` hardcodes them, and apps may
    // reference them directly (preload links, sprite). The plugin also inlines
    // the icon map, since @1024pix/nebulix-styles is not published.
    stylesAssets({
      assetsDirs: [join(stylesRoot, 'assets'), join(stylesRoot, 'dist')],
      namespace: '@1024pix/nebulix-ember',
      iconsSource: join(stylesRoot, 'dist/icons.js'),
      iconsModule: 'src/helpers/icons.js',
    }),

    // Remove leftover build artifacts when starting a new build.
    addon.clean(),
  ],
};
