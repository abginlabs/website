# Consuming Core documentation in the Website

## Pin the source and the packages together

Start with `framework.lock.json` in the Website root. Its `documentationRevision` identifies the exact Core revision
for documentation and example files. Resolve `documentationSourcePaths`, `publicApiSourcePath`, `changelogSourcePath`,
and `examplesSourcePaths` from that revision's root. Resolve `packageTarballs` from the Website root. Verify the package
digests before installing with pnpm. [Candidate setup](../README.md#set-up-a-checkout)

Keep the reference, candidate artifacts, and the Website's package manager lockfile together for each versioned docs
build. All six packages in this handoff use `0.1.0`, so identify the candidate by its Git SHA and tarball hashes as well as
its version. A new build can have the same version and different bytes. Update the source revision, package artifacts,
hashes, and lockfile together when adopting a new candidate. The Website owns the lockfile and can use a frozen install
to check that the same package set resolves in a fresh checkout. Use public package imports for the running application.

## Read guides from the pinned revision

Render the component pages, installation guide, Prose guide, and Background guide from Core Markdown. Pull additional
technical sections from the package READMEs and specs listed in `documentation-source-inventory.md`. Website-owned
titles, slugs, navigation groups, page descriptions, and search records can point to these sources.

The Website may transform Markdown to HTML at build time, split a long guide by section, create a table of contents,
highlight code, or attach a live preview. Preserve section links, table semantics, fenced code, and the intended
reading order. Rewrite Core-relative links to their versioned Website routes where those routes exist. Link to
the pinned Core revision for repository material without a Website route. Treat rendered pages and search data as
derived output. Fix shared technical content in Core and refresh the pin to bring the change into the Website.

Show the local candidate setup while the packages are private. Keep registry and CDN commands clearly associated with
post-publication use. A docs version label should use the reviewed release status of its pinned Core revision.

## Generate API tables from the same candidate

Use `docs/public-api.json` for the set of documented package exports, named declarations, classes, configuration
attributes, custom properties, utilities, optional stylesheets, and events. Use the shipped TypeScript declarations for
signatures and types. Use the package READMEs and component guides for meaning, examples, defaults, and limitations.

Build component details from `@abgin/css/components.json` and `@abgin/css/classes.json`. Read resolved token tables
from `@abgin/css/tokens.json` and surface roles from `@abgin/css/surfaces.json`. Join component rows to their Core pages
by component name, with the catalog as the guide to grouping and display labels. Resolve these manifest imports at build
time from the installed candidate. Where a guide already includes the corresponding table, keep one presentation on the
page and use metadata for the generated rows. Check generated references against `docs/public-api.json` and flag any
unexplained disagreement for Core review.

## Use runnable sources for examples

Take complete integrations and excerpts from the paths in `examples/README.md`. Start with `examples/documentation/page.html`
and the companion files in `examples/documentation/src/` for a reading and reference composition. Use `examples/html/`
for plain HTML and standalone examples and `examples/vite-ts/` for a modular application. Code fences in a component
guide can supply short examples that depend on that guide's context.

Where a route shows both a preview and its code, derive both from the same source or link to the full example at the
pinned revision. Show any imports or setup a reader needs to run an excerpt, and test the result against the packaged
exports. This keeps a copied snippet and its preview in sync without maintaining a second example application.

## Present the changelog from Core

Render `CHANGELOG.md` directly from the pinned revision. Group or filter the release entries as the Website needs,
keeping Core's entry wording, link destinations, candidate labels, and the distinction between released and Unreleased
content. Surface applicable migration instructions from the changelog and its linked Core guides. Keep the Website's
navigation and version selectors separate from the changelog entries themselves.
