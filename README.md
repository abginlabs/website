# Abgin Website

The Website is the documentation application for Abgin. It generates static HTML with Astro, TypeScript, Content Collections, and Markdown. Abgin provides the interface, and Shiki highlights code during the build. Vitest and Playwright verify the application.

[Abgin Core](https://github.com/abginlabs/abgin) owns the documentation, examples, changelog, public API, and packages. This repository owns the routes, layouts, navigation, and presentation. [Contribution guide](CONTRIBUTING.md)

## Set up a checkout

Use Node.js `26.13.1` from `.nvmrc` and npm `12.2.2` from `package.json`. Obtain the accepted private candidate ZIP named in `framework.lock.json` from an authorized maintainer or approved private artifact store. Keep the archive outside `public/`. Bootstrap requires Windows `tar` or the `unzip` command on Linux and macOS.

```sh
node scripts/framework.mjs prepare "<path-to-accepted-candidate.zip>"
npm ci --ignore-scripts
npm run candidate:verify-installed
npm run dev -- --host 127.0.0.1 --port 0
```

Open the printed **Local** URL and go to `/docs/`. If you received the six tarballs with the Website review bundle, you can place its `package-candidates/` beside `package.json` and run `node scripts/framework.mjs verify` before installing. The artifacts stay Git-ignored locally and are outside the static output.

The Website shell uses `@abgin/css@0.1.0` and `@abgin/ui@0.1.0` from npm through the `@abgin/css-release` and `@abgin/ui-release` aliases. These releases provide the shell styles and behaviors used by the site. Documentation metadata, canonical examples, and private synchronization use the accepted candidate archives pinned in `framework.lock.json`.

To try the public standalone release, run `npm install @abgin/abgin@0.1.0` in a separate project.

## Build and check

```sh
npm run verify
npm run search:verify
npm exec -- playwright install chromium
npm run test:browser -- --project chromium
npm run preview -- --host 127.0.0.1 --port 0
```

`npm run verify` checks the candidate, pinned content, Astro and TypeScript, lint, formatting, and unit tests, then runs the production build. The generated site is in `dist/`. The browser suite serves that directory with Astro Preview. Set `ABGIN_TEST_PORT` if the local test port is occupied.

Set `ABGIN_SITE_ORIGIN` only when an approved HTTPS origin is available. The candidate pages carry `noindex,nofollow`.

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
`content-snapshot/` and accepted package tarballs without a Core checkout.

`documentation-versions.json` selects the default documentation and records approved contexts. The current development candidate is
canonical at `/docs/`, with previews under `/examples/`. Additional contexts provide their own lock, verified snapshot and
installed package artifacts. The build uses those inputs for source links, API metadata and example compilation. A separate
development context uses `/docs/next/` when it is registered, and other non-default contexts use `/docs/<version>/`.
See [registering documentation versions](CONTRIBUTING.md#register-an-approved-documentation-version) for the approval and preparation steps.

`scripts/content-registry.mjs` defines the approved standalone guides. The preparation step discovers components from the
pinned Core catalog and confirms their membership against the installed component manifest. Astro reads the resulting
registry to generate articles, catalog links, navigation, breadcrumbs, and reading order. The API index uses build-time
package metadata and selected shipped TypeScript signatures. Existing class tables stay in their Core articles.

```sh
npm run content:prepare -- --core <core-checkout>
npm run content:verify
npm run build
npm run content:validate
```

Preparation reads the pinned commit from Git and checks the replacement before changing the snapshot. Build validation
examines the rendered HTML for missing routes, anchors, and incorrect source or reading links. See the [source inventory](contracts/documentation-source-inventory.md)
and [contribution guide](CONTRIBUTING.md) to add a supported guide after candidate approval.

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

The Website includes all 33 component guides, the component catalog, Installation, optional presentation styles, Glass,
integrations, API reference, and the Changelog. Playground, Showcase, and Sponsors show Under Construction pages.

## CI candidate access

Public pull requests run a credential-free source check. Full Website verification on the official `main` branch retrieves the approved private candidate with a scoped Artifact Reader token. The workflow verifies the archive digest before extracting candidate packages and uses the checked-in content snapshot. The protected synchronization workflow verifies generated proposals before delivery.

See the [Website synchronization setup](docs/synchronization-setup.md) for verified Core handoffs, retained release artifacts, and the draft proposal review workflow.
