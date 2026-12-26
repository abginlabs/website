# Contributing to the Abgin Website

Keep this repository independent of Core. It has its own dependencies, lockfile, tests, and build. Use Abgin's public package exports and follow the five contracts in every phase.

- [Design](contracts/DESIGN_CONTRACT.md)
- [Content](contracts/CONTENT_CONTRACT.md)
- [Architecture](contracts/ARCHITECTURE_CONTRACT.md)
- [Scope](contracts/SCOPE_CONTRACT.md)
- [Journey](contracts/JOURNEY_CONTRACT.md)

Build UI with semantic HTML and Abgin components. Limit site CSS to layout, reading widths, site typography, and other Website composition. When Abgin lacks a reusable capability, document the use case and why the current public APIs fall short so it can be evaluated in Core.

Write plain English for developers trying to get something done. Technical explanations, examples, and release entries come from Core. The Website supplies navigation, page metadata, and presentation. Read the [consumption guide](contracts/documentation-consumption-guide.md) before changing the ingestion rules.

## Update documentation

1. Make technical corrections, add examples, and review public API changes in Core.
2. Obtain the maintainer-approved documentation commit and its review manifest. Run the following to generate a proposed
   lock. It checks the full commit, reviewed tree, changed-file hashes, and example inventory. Review the output and update
   `framework.lock.json` with the approved documentation fields. Package updates follow the release or candidate workflow.

   ```sh
   node scripts/documentation-pin.mjs <core-checkout> <approved-commit> <review-manifest.json>
   ```

3. For an additional standalone guide, add its source and presentation record to `scripts/content-registry.mjs`. For a
   component, add the guide and catalog entry in Core and ship matching metadata. Its route and navigation then follow
   from the verified catalog.
4. Prepare the registered context from the approved Core checkout, then run `npm run build` and `npm run search:verify`.
   Commit the reproducible snapshot through the normal review process. Keep private tarballs and credentials outside the
   served site.

Add or update example associations in the Core inventory. The component and feature IDs connect examples to the relevant
articles. Keep complete source files, markup, ID relationships and dependencies in Core. Check the focused preview, the
full example, and copied source after preparation. Keep presentation changes in the shared Website renderer and use
Abgin for its controls. Keep the Website's shared optical session and each independent preview scoped to their documents.

A missing guide or a catalog mismatch fails preparation. Check the Core catalog, guide path, and shipped metadata in the
approved revision. Report technical defects against that source. Adjust Website presentation in the layouts, category
indexes, or reference components, and let the next preparation regenerate the snapshot. [Build instructions](README.md#build-and-check)

## Register an approved documentation version

`documentation-versions.json` selects the default documentation context and can identify the latest stable and development contexts. The current stable release uses the Website root and its `framework.lock.json`. Approved additional contexts live under `documentation-contexts/<id>` with their own lock, package verification inputs, installation and snapshot. Register the reviewed status and supply the verified Core tag, release URL and package commit for a published release. A date is optional.

Run `node scripts/sync/registry-release.mjs hydrate` to install all registered public versions from npm. Use reviewed
artifacts for private candidate contexts. Prepare the version from the approved Core checkout, then verify every
registered context.

```sh
node scripts/documentation-versions.mjs prepare <id> --core <core-checkout>
node scripts/documentation-versions.mjs verify
npm run build
```

Preparing documentation uses the documentation commit in the selected lock. Add `--include-package-trees` when an article links to framework implementation files so those paths can be verified against the package commit. Each version resolves its own metadata and compiles examples with its own installed packages. Keep archival examples, assets and source links with their original context.

Core owns the wording of `CHANGELOG.md`. Use a document title and level-two headings for `Unreleased`, an exact candidate or prerelease version, or a release such as `[0.2.0] - YYYY-MM-DD`. Describe categories with level-three headings when they help readers. The Website preserves authored Markdown and displays a release link when reviewed metadata is available.

## Verify documentation search

Run `npm run build` after preparing or registering verified content. The build validates the emitted HTML and generates the
Pagefind index in `dist/pagefind/` from the approved article and reference regions. The global Changelog has its own search
scope. Navigation, example previews and controls, and placeholder pages stay outside the indexed regions.

Use `npm run search:verify` to check the indexed routes and anchors against the production HTML. With production preview open,
test a component name, an exact class or package path, and a Changelog section. Verify that archive results use their own
route namespace. For a missing result, check the page's registered context, rendered searchable region, and heading ID before
adjusting ranking. Keep technical terms in the verified source and rebuild the index with every content update.
If preview serves stale results, rebuild and run `npm run search:verify` to check the index against the current HTML.
