# Website architecture contract

Abgin is the Website’s sole UI framework. Use its documented markup, classes, tokens, and behaviors for
components it already provides. Compose them with semantic HTML. Limit custom CSS to site-level structure,
composition, spacing, and brand polish. Evaluate any missing reusable UI capability in Core first.

Use Abgin’s public package exports. Install the verified tarballs as a set while the packages are private, and pin
the matching Core commit for documentation and examples. Keep package and lockfile paths portable within the
Website checkout. Keep reading and ordinary navigation usable without JavaScript, and mount behaviors and optional
Glass only where a view needs them. [Documentation consumption guide](documentation-consumption-guide.md)

Keep the Core and Website repositories independent. Each owns its dependencies, configuration, lockfile, tests,
and release lifecycle. Core owns framework packages and builds, design tokens, components, behavior modules,
the Glass engine, technical documentation, package and API metadata, examples, changelog, and framework migration
source. The Website owns its application, layouts and routes, navigation, search, version and changelog
presentation, landing pages and placeholders, SEO, hosting, deployment, visual design, and imagery curation.
