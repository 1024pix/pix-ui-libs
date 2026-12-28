/**
 * `@1024pix/nebulix-styles` is private and never published: every framework
 * package embeds it at build time. A change to what it ships is therefore only
 * released if the PR adds a changeset on each of those framework packages.
 */

export const STYLES_PACKAGE = '@1024pix/nebulix-styles';

/**
 * Directories whose content ends up in the framework packages' builds. The icon
 * sprite and map are not committed: they are generated from `generate-svg-sprite`.
 */
export const SHIPPED_STYLES_PATHS = [
  'core/nebulix-styles/src/',
  'core/nebulix-styles/assets/',
  'core/nebulix-styles/tooling/generate-svg-sprite/',
];

const MAX_LISTED_FILES = 10;

const DEPENDENCY_FIELDS =['dependencies', 'devDependencies', 'peerDependencies'];

/**
 * @param {string[]} changedFiles Paths relative to the repository root.
 * @returns {string[]} The changed files that are shipped by the framework packages.
 */
export function shippedStylesChanges(changedFiles) {
  return changedFiles.filter((file) => SHIPPED_STYLES_PATHS.some((path) => file.startsWith(path)));
}

/**
 * The published workspace packages that embed the styles, i.e. those declaring
 * a dependency on {@link STYLES_PACKAGE}.
 *
 * @param {Array<{ name: string, private?: boolean } & Record<string, unknown>>} packageJsons
 * @returns {string[]}
 */
export function findStylesConsumers(packageJsons) {
  return packageJsons
    .filter((pkg) => !pkg.private)
    .filter((pkg) => DEPENDENCY_FIELDS.some((field) => Object.hasOwn(pkg[field] ?? {}, STYLES_PACKAGE)))
    .map((pkg) => pkg.name)
    .sort();
}

/**
 * @param {string[]} addedFiles Files added by the PR, relative to the repository root.
 * @returns {string[]} Ids of the changesets added by the PR.
 */
export function addedChangesetIds(addedFiles) {
  return addedFiles
    .map((file) => /^\.changeset\/([^/]+)\.md$/.exec(file)?.[1])
    .filter((id) => id !== undefined && id !== 'README');
}

/**
 * @param {{ changesets: Array<{ id: string, releases: Array<{ name: string, type: string }> }> }} status
 *   The JSON written by `changeset status --output`.
 * @param {string[]} changesetIds Only these changesets are considered.
 * @returns {Set<string>} Packages released by these changesets.
 */
export function releasedPackages(status, changesetIds) {
  const ids = new Set(changesetIds);
  return new Set(
    status.changesets
      .filter((changeset) => ids.has(changeset.id))
      .flatMap((changeset) => changeset.releases)
      .filter((release) => release.type !== 'none')
      .map((release) => release.name),
  );
}

/**
 * @param {object} input
 * @param {string[]} input.changedFiles Files changed by the PR.
 * @param {string[]} input.addedFiles Files added by the PR.
 * @param {Array<Record<string, unknown>>} input.packageJsons Every workspace package.json.
 * @param {() => ReturnType<typeof JSON.parse>} input.readStatus Runs `changeset status --output`
 *   and returns its JSON. Only called when the styles changed.
 * @returns {{ ok: boolean, message: string }}
 */
export function checkStylesChangeset({ changedFiles, addedFiles, packageJsons, readStatus }) {
  const stylesChanges = shippedStylesChanges(changedFiles);
  if (stylesChanges.length === 0) {
    return { ok: true, message: `No change shipped from ${STYLES_PACKAGE}.` };
  }

  const consumers = findStylesConsumers(packageJsons);
  if (consumers.length === 0) {
    return {
      ok: false,
      message: `${STYLES_PACKAGE} changed but no published package depends on it: declare it in the devDependencies of the packages that embed it.`,
    };
  }

  const changesetIds = addedChangesetIds(addedFiles);
  const released = changesetIds.length === 0 ? new Set() : releasedPackages(readStatus(), changesetIds);
  const missing = consumers.filter((name) => !released.has(name));

  if (missing.length === 0) {
    return { ok: true, message: `Styles change released by ${consumers.join(', ')}.` };
  }

  return {
    ok: false,
    message: [
      `${STYLES_PACKAGE} is not published: its changes only ship through the packages that embed it.`,
      'Changed:',
      ...stylesChanges.slice(0, MAX_LISTED_FILES).map((file) => `  - ${file}`),
      ...(stylesChanges.length > MAX_LISTED_FILES ? [`  … and ${stylesChanges.length - MAX_LISTED_FILES} more`] : []),
      'Add a changeset (`pnpm changeset`) releasing:',
      ...missing.map((name) => `  - ${name}`),
    ].join('\n'),
  };
}
