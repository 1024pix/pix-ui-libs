import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  addedChangesetIds,
  checkStylesChangeset,
  findStylesConsumers,
  releasedPackages,
  shippedStylesChanges,
} from './check.mjs';

const STYLES = { name: '@1024pix/nebulix-styles', private: true };
const EMBER = { name: '@1024pix/nebulix-ember', devDependencies: { '@1024pix/nebulix-styles': 'workspace:*' } };
const VUE = { name: '@1024pix/nebulix-vue', devDependencies: { '@1024pix/nebulix-styles': 'workspace:*' } };
const DOCS_APP = { name: 'docs-app', private: true, devDependencies: { '@1024pix/nebulix-styles': 'workspace:*' } };

function statusWith(...changesets) {
  return { changesets, releases: [] };
}

function changeset(id, ...names) {
  return { id, summary: '', releases: names.map((name) => ({ name, type: 'patch' })) };
}

describe('shippedStylesChanges', function () {
  it('keeps the sources, assets and icons of the styles package only', function () {
    const changes = shippedStylesChanges([
      'core/nebulix-styles/src/components/actions/pix-button.scss',
      'core/nebulix-styles/assets/fonts/Nunito/Nunito-Bold.woff2',
      'core/nebulix-styles/README.md',
      'core/nebulix-styles/tooling/generate-svg-sprite/icons/ticket/default.svg',
      'ember/nebulix/src/index.js',
    ]);

    assert.deepEqual(changes, [
      'core/nebulix-styles/src/components/actions/pix-button.scss',
      'core/nebulix-styles/assets/fonts/Nunito/Nunito-Bold.woff2',
      'core/nebulix-styles/tooling/generate-svg-sprite/icons/ticket/default.svg',
    ]);
  });
});

describe('findStylesConsumers', function () {
  it('returns the published packages depending on the styles package', function () {
    const consumers = findStylesConsumers([STYLES, VUE, DOCS_APP, EMBER, { name: 'other', dependencies: {} }]);

    assert.deepEqual(consumers, ['@1024pix/nebulix-ember', '@1024pix/nebulix-vue']);
  });

  it('accepts dependencies and peerDependencies too', function () {
    const consumers = findStylesConsumers([
      { name: 'a', dependencies: { '@1024pix/nebulix-styles': '*' } },
      { name: 'b', peerDependencies: { '@1024pix/nebulix-styles': '*' } },
    ]);

    assert.deepEqual(consumers, ['a', 'b']);
  });
});

describe('addedChangesetIds', function () {
  it('extracts the changeset ids, ignoring the README and other files', function () {
    const ids = addedChangesetIds(['.changeset/brave-cats-sing.md', '.changeset/README.md', '.changeset/config.json', 'README.md']);

    assert.deepEqual(ids, ['brave-cats-sing']);
  });
});

describe('releasedPackages', function () {
  it('only considers the given changesets and ignores "none" releases', function () {
    const status = statusWith(
      changeset('mine', '@1024pix/nebulix-ember'),
      { id: 'mine-too', summary: '', releases: [{ name: '@1024pix/nebulix-vue', type: 'none' }] },
      changeset('already-on-dev', '@1024pix/nebulix-vue'),
    );

    assert.deepEqual(releasedPackages(status, ['mine', 'mine-too']), new Set(['@1024pix/nebulix-ember']));
  });
});

describe('checkStylesChangeset', function () {
  const stylesChange = 'core/nebulix-styles/src/styles/_colors.scss';

  it('passes without reading the changesets when the styles did not change', function () {
    const result = checkStylesChangeset({
      changedFiles: ['ember/nebulix/src/index.js', 'core/nebulix-styles/README.md'],
      addedFiles: [],
      packageJsons: [STYLES, EMBER],
      readStatus: () => assert.fail('changeset status should not run'),
    });

    assert.equal(result.ok, true);
  });

  it('passes when an added changeset releases every consumer', function () {
    const result = checkStylesChangeset({
      changedFiles: [stylesChange, '.changeset/new.md'],
      addedFiles: ['.changeset/new.md'],
      packageJsons: [STYLES, EMBER, VUE],
      readStatus: () => statusWith(changeset('new', '@1024pix/nebulix-ember', '@1024pix/nebulix-vue')),
    });

    assert.equal(result.ok, true);
  });

  it('passes when consumers are released by different added changesets', function () {
    const result = checkStylesChangeset({
      changedFiles: [stylesChange],
      addedFiles: ['.changeset/a.md', '.changeset/b.md'],
      packageJsons: [STYLES, EMBER, VUE],
      readStatus: () => statusWith(changeset('a', '@1024pix/nebulix-ember'), changeset('b', '@1024pix/nebulix-vue')),
    });

    assert.equal(result.ok, true);
  });

  it('fails and names the consumers missing a changeset', function () {
    const result = checkStylesChangeset({
      changedFiles: [stylesChange],
      addedFiles: ['.changeset/new.md'],
      packageJsons: [STYLES, EMBER, VUE],
      readStatus: () => statusWith(changeset('new', '@1024pix/nebulix-ember')),
    });

    assert.equal(result.ok, false);
    assert.match(result.message, /- @1024pix\/nebulix-vue/);
    assert.doesNotMatch(result.message, /- @1024pix\/nebulix-ember/);
    assert.match(result.message, /- core\/nebulix-styles\/src\/styles\/_colors\.scss/);
  });

  it('fails without running changeset status when the PR adds no changeset', function () {
    const result = checkStylesChangeset({
      changedFiles: [stylesChange],
      addedFiles: [],
      packageJsons: [STYLES, EMBER],
      readStatus: () => assert.fail('changeset status should not run'),
    });

    assert.equal(result.ok, false);
    assert.match(result.message, /- @1024pix\/nebulix-ember/);
  });

  it('ignores changesets already pending on the base branch', function () {
    const result = checkStylesChangeset({
      changedFiles: [stylesChange],
      addedFiles: ['.changeset/unrelated.md'],
      packageJsons: [STYLES, EMBER],
      readStatus: () => statusWith(changeset('unrelated'), changeset('already-on-dev', '@1024pix/nebulix-ember')),
    });

    assert.equal(result.ok, false);
  });

  it('truncates a long list of changed files', function () {
    const result = checkStylesChangeset({
      changedFiles: Array.from({ length: 13 }, (_, i) => `core/nebulix-styles/src/file-${i}.scss`),
      addedFiles: [],
      packageJsons: [STYLES, EMBER],
      readStatus: () => statusWith(),
    });

    assert.match(result.message, /file-9\.scss\n  … and 3 more/);
    assert.doesNotMatch(result.message, /file-10\.scss/);
  });

  it('fails when no published package declares the styles package', function () {
    const result = checkStylesChangeset({
      changedFiles: [stylesChange],
      addedFiles: [],
      packageJsons: [STYLES, { name: '@1024pix/nebulix-ember' }],
      readStatus: () => statusWith(),
    });

    assert.equal(result.ok, false);
    assert.match(result.message, /no published package depends on it/);
  });
});
