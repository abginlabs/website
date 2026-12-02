# Documentation source inventory

Use these paths from the root of the Core revision recorded in [`framework.lock.json`](../framework.lock.json). Read
package exports from the matching candidate tarballs.

## Ownership

Core owns framework code and builds, design tokens, components, behaviors, the Glass engine, and the public contracts
that explain how they work. Core also maintains package metadata, setup and component guides, examples, the changelog,
and framework migration instructions when they apply.

The Website owns the application and its reading experience, including layouts, routes, navigation, search, version and
changelog presentation, landing pages, deferred-section placeholders, SEO, deployment, visual design, and background
image curation. It can write interface text and introductions to help readers find the relevant Core material.

## Sources by subject

| Subject | Authoritative source | How to use it |
| --- | --- | --- |
| Getting started | `docs/INSTALLATION.md` and the applicable runnable example | Use the installation guide for package choice and first steps. The root `README.md` is the project overview and Core checkout guide. |
| Installation and integration | `docs/INSTALLATION.md` | Use the guide for bundled, selective, standalone, and opt-in Glass setup. Use `docs/spec/BUILD_AND_DISTRIBUTION.md` and the package READMEs for package-specific details. Public registry and CDN examples in the guide are labeled for use after publication. |
| Configuration | `docs/INSTALLATION.md` under “Theme, direction, appearance,” `packages/core/README.md` under “Configuration,” and `docs/spec/COMPONENT_STANDARD.md` under “Configuration attributes” | Keep these roles distinct. The installation guide shows how to configure a page, the Core package README explains the JavaScript API, and the specification defines the shared attribute contract. |
| Components | `docs/components/README.md` and `docs/components/<name>.md` | Use the index for the 31 bundled components and optional Code and Kbd. Use the individual pages for markup, accessibility, keyboard behavior, direction, appearance, and limits. `docs/spec/COMPONENT_STANDARD.md` supplies shared rules. |
| Prose and Background | `docs/PROSE.md` and `docs/BACKGROUND.md` | Use these guides for the optional styles, preview isolation, decorative media, and optical eligibility and fallback rules. |
| Behaviors and Glass | `packages/ui/README.md`, `packages/glass/README.md`, and relevant component pages | Use these for initialization, lifecycle, options, and rendering behavior. Use `docs/spec/RENDERING_STRATEGY.md` for browser support and fallback policy. |
| Accessibility and themes | `docs/spec/ACCESSIBILITY.md`, `docs/spec/DESIGN_TOKENS.md`, and applicable feature or component pages | Use the specs for cross-cutting guidance. Add site-specific evidence for the Website's own design and content. |
| API reference | `docs/public-api.json` and the exported declarations and CSS metadata from the matching tarballs | Use the JSON for the reviewed inventory of exports, named declarations, classes, configuration attributes, utilities, custom properties, and events. Read declarations for signatures and package metadata for detailed tables. |
| Runnable examples | `examples/README.md` and the actual files in `examples/html/`, `examples/vite-ts/`, `examples/tailwind/`, `examples/documentation/`, `examples/react/`, `examples/vue/`, `examples/laravel/`, and `examples/django/` | Use the README to find a tested integration. Pull runnable code from the example itself. The documentation example exercises selective, standalone, and Tailwind builds against packed candidates. |
| Composition references | `apps/playground/docs-standard.html`, `apps/playground/compositions.html`, `apps/playground/docs-glass.html`, and their companion files | Consult the private Playground for reference markup and demonstrated behavior. Use package exports and `examples/` for consumer-facing code. |
| Changelog and migration | `CHANGELOG.md` and the migration notes it links, with policy in `docs/RELEASING.md` | Render the changelog in its original order and retain candidate and unreleased labels. `docs/RELEASE_NOTES.md` is a draft candidate summary. |
| Package identity | `packages/abgin/package.json`, `packages/core/package.json`, `packages/css/package.json`, `packages/ui/package.json`, `packages/glass/package.json`, and `packages/tailwind/package.json` | The source manifests declare names, versions, and exports. The matching packed manifests show the shipped bytes' identity and resolved dependency ranges. The handoff reference binds them to the Core revision and digests. |
| Project and release context | `docs/PROJECT_BRIEF.md`, `docs/ROADMAP.md`, `docs/DECISIONS.md`, `docs/RELEASE_READINESS.md`, and `docs/RELEASING.md` | Consult these for rationale, project plans, verified scope, and release gates. Consumer guides and verified exports govern supported usage. |

## Exported package metadata

| Public export | Website use | Core provenance |
| --- | --- | --- |
| `@abgin/css/components.json` | Build component tables with base classes, modifier families, native elements, surface roles, and stylesheets. | `packages/css/src/components/*.json`, assembled by the CSS build. |
| `@abgin/css/classes.json` | List recognized classes per component and utility classes. | Shipped component and utility CSS, indexed by `packages/css/scripts/build.ts`. |
| `@abgin/css/tokens.json` | Show resolved system, material, and theme values, including built-in legibility floors. | `packages/css/tokens/*.tokens.json` and `packages/css/tokens/themes/*.tokens.json`, resolved by the CSS build. |
| `@abgin/css/surfaces.json` | Describe built-in surface roles and use the supplied manifest for the optional optical loader. | Surface selectors and roles in component metadata, compiled by the CSS build. See `docs/BACKGROUND.md` for eligibility rules. |
| `abgin/manifest.json` | Check file names, sizes, and SHA-256 digests when serving the standalone distribution as static assets. | Standalone build in `packages/abgin/scripts/build.ts`. |

`pnpm run check:api` checks the reviewed `docs/public-api.json` against the build. For differences among prose, the API
inventory, and the shipped packages, check that the sources share the same revision and report any remaining mismatch
in Core.

The accepted Documentation Step 06 handoff records why the reading, enhanced documentation, and optical compositions
are suitable references. Use the tracked sources and packed exports listed above for current documentation.
