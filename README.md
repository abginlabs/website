# Abgin Website

The Website is the documentation application for Abgin. It generates static HTML with Astro, TypeScript, Content Collections, and Markdown. Abgin provides the interface, and Shiki highlights code during the build. Vitest and Playwright verify the application.

[Abgin Core](https://github.com/abginlabs/abgin) owns the documentation, examples, changelog, public API, and packages. This repository owns the layouts and the presentation. [Contribution guide](CONTRIBUTING.md)

## Set up a checkout

Use Node.js `26.13.1` from `.nvmrc` and npm `12.2.2` from `package.json`.

```sh
npm ci --ignore-scripts
npm run dev
```

Open the printed **Local** URL and go to `/docs/`. The public checkout installs Abgin from npm, including
`@abgin/abgin`. The dev and build scripts fetch the published archives they need for verification and check them against
`framework.lock.json`. The downloaded files are Git-ignored and stay outside the static output. To reinstall and verify
all registered public contexts in one step, run `node scripts/sync/registry-release.mjs hydrate`.

## Build and check

```sh
npm run build
npm run search:verify
npm exec -- playwright install chromium
node scripts/sync/verify-release-search.mjs
npm run preview -- --host 127.0.0.1 --port 0
```

The build checks pinned content and package metadata, validates the generated site in `dist/`, and builds the Pagefind
index. The release search check uses Chromium to verify that Quick Start and the current release are searchable.

Set `ABGIN_SITE_ORIGIN` only when an approved HTTPS origin is available. The candidate pages carry `noindex,nofollow`.

## Pages

Every page of the documentation is written in the framework, in `docs/pages` of its repository, and names the version it
is written for. It serves every later version until it changes. So this website keeps one copy of every writing, in
`documents/`, and takes only what is new or changed from a release:

| Place                               | What it is                                              |
| ----------------------------------- | ------------------------------------------------------- |
| `documents/pages/<id>/<since>.json` | A page, by the version it is written for                |
| `documents/pages/<id>/*.demo.js`    | What its samples do by script                           |
| `documents/pictures/`               | The pictures of the samples                             |
| `documents/releases/<version>.json` | The pages of a release, and their places in the sidebar |

Don't change these files here. Change the page in the framework, and the next release brings it. To see it before that,
build the packages of the framework once and run:

```sh
npm run docs:local
```

It shows the pages and the packages of the framework in `../abgin-framework` or `../abgin`, and again after every change
there. Another folder is `npm run docs:local -- <folder>`.

People can read the documentation of older versions too, under `/docs/<version>/`. `npm run build` makes the website once
with the newest Abgin, and then once more for each older version with the packages it had, so its samples look and work
as they did. An older version is only a few small files in `documentation-contexts/`: which packages it had, and which
commit of the framework its texts are from. A correction such as `0.5.1` takes the place of `0.5.0`.

The scripts of the samples know the website only through `src/scripts/docs/site.ts`. Old pages stay, so what is in there
keeps its name and its meaning.

## Documentation search

The production build generates a local Pagefind index from the rendered guides, component reference, API reference, and
Changelog. Search uses the documentation version open on the page. Choose **Changelog** in the dialog to search release
notes. Results can link directly to the section where a term appears. Enter a class or package path as written, such as
`btn-primary` or `@abgin/ui/modal`, to search for that technical identifier.

Run `npm run build` and `npm run preview -- --host 127.0.0.1 --port 0` to try search. Open **Search documentation**, or press
`Ctrl+K` or `⌘K`. Use the arrow keys to select a result, Enter to open it, and Escape to close the dialog.
`npm run search:verify` checks the generated index against the HTML in `dist/`. The development server displays a build and
preview prompt when search is opened. Ordinary documentation links remain available with JavaScript disabled.

## Sources and versioning

`framework.lock.json` pins the package commit, package tree and archive digests. A documentation-only refresh has its own
approved `documentationRevision` and `documentationSourceTree`. Its portable proof verifies both raw Git commit objects
and authenticates the Markdown, API data and examples through the documentation tree. The documentation build uses the committed
`content-snapshot/` and the verified npm packages without a Core checkout. For an older version, `hydrate` fetches the
same files from the commit in its lock and compares every one of them.

`documentation-versions.json` selects the default documentation and records approved contexts. The current stable release is
canonical at `/docs/`, with previews under `/examples/`. Additional contexts provide their own lock, verified snapshot and
installed package artifacts. The build uses those inputs for source links, API metadata and example compilation. A separate
development context uses `/docs/next/` when it is registered, and other non-default contexts use `/docs/<version>/`.
See [registering documentation versions](CONTRIBUTING.md#register-an-approved-documentation-version) for the approval and preparation steps.

`scripts/content-registry.mjs` defines the approved standalone guides. The preparation step discovers components from the
pinned Core catalog and confirms their membership against the installed component manifest. Astro reads the resulting
registry to generate articles, and catalog links. `docs/pages/map.json` in Core gives every page its place in the sidebar. The API index uses build-time
package metadata and selected shipped TypeScript signatures. Existing class tables stay in their Core articles.

```sh
node scripts/documentation-versions.mjs prepare <id> --core <core-checkout> --include-package-trees
npm run content:verify
npm run build
npm run content:validate
```

Preparation reads the pinned commit from Git and checks the replacement before changing the snapshot. Build validation
examines the rendered HTML for missing routes, anchors, and incorrect source links. See the [source inventory](contracts/documentation-source-inventory.md)
and [contribution guide](CONTRIBUTING.md) to add a supported guide after approval.

## Changelog

Core owns `CHANGELOG.md`. The Website verifies its pinned bytes, reads the Markdown structure, and builds the release outline
and sections. Supported release headings include `Unreleased`, `0.1.0 candidate`, and `[0.2.0] - YYYY-MM-DD`, with
optional release dates and authored category headings. A release URL or public status comes from recorded release metadata.
Run `npm run changelog:verify` and `npm run versions:verify` to check the source and registry.

## Live examples

The example inventory lives in Core at `examples/documentation/examples.json`. When the approved documentation revision
includes it, preparation verifies its registered pages, stylesheet and module imports, source anchors, assets and Git blobs.
The prepared snapshot preserves the file bytes. A missing source or invalid association fails preparation.

The production build serves independent, same-origin preview documents under `/examples/`. A page opens its relevant
specimen and retains the connected form, overlay or navigation markup. The Website builds those documents from the verified
sources and installed packages. The document boundary keeps demo behavior and focus local. The reviewed scripts run with
a resource policy that allows local dependencies. The parent passes theme and CSS appearance using validated values, and
the optical example controls its own renderer.

The Code views highlight the verified source at build time. The Copy buttons use the same bytes via Abgin Clipboard.
Readers can select the visible source with JavaScript disabled. Use `npm run build` then `npm run preview` to test the emitted
preview routes and their dependencies.

The Website includes the component guides, component catalog, Installation, optional presentation styles, Glass,
integrations, API reference, and the Changelog. Playground, Showcase, and Sponsors show Under Construction pages.

## CI and private candidates

Public pull requests run a credential-free source check. On official `main`, the public release job installs the recorded
npm releases and verifies the build and search. For a checkout pinned to a private development candidate, the protected job
retrieves the approved archive with a scoped Artifact Reader token and verifies its digest before extracting the packages.
To prepare such a checkout locally, obtain the approved ZIP and run `node scripts/framework.mjs prepare <candidate-zip>`
before `npm ci --ignore-scripts`.

See the [Website synchronization setup](docs/synchronization-setup.md) for verified Core handoffs, retained release artifacts, and the draft proposal review workflow.
