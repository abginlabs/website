# Abgin package candidates

Documentation metadata, canonical examples, and private synchronization use the six reviewed private candidates recorded
in [the framework lock](../framework.lock.json). Fetch and verify the packages from the approved handoff before installing.
The Website uses relative tarball paths and an npm override that references the direct `@abgin/core` dependency using
`$@abgin/core`. UI and Glass then resolve the same Core candidate. [Installation steps](../README.md#set-up-a-checkout)

The Website shell uses the public `@abgin/css@0.1.0` and `@abgin/ui@0.1.0` releases through the npm aliases
`@abgin/css-release` and `@abgin/ui-release` for its shell styles and behaviors.

| Package | Tarball | Where to start |
| --- | --- | --- |
| `@abgin/core` | `abgin-core-0.1.0.tgz` | Import `@abgin/core` or use `/config`, `/lifecycle`, `/features`, and `/scheduler`. |
| `@abgin/css` | `abgin-css-0.1.0.tgz` | Start with `/standard.css` or the root stylesheet for Standard and CSS Glass together. `/select` and the JSON exports support build-time selection and reference pages. |
| `@abgin/ui` | `abgin-ui-0.1.0.tgz` | Import individual subpaths such as `/tabs`, `/drawer`, `/clipboard`, or `/auto`. The package exports subpaths only. |
| `@abgin/glass` | `abgin-glass-0.1.0.tgz` | Use `/loader` and `/webgl` for an opt-in optical route. Supply the matching `@abgin/css/surfaces.json` and keep CSS Glass available. |
| `@abgin/tailwind` | `abgin-tailwind-0.1.0.tgz` | The root export is the Tailwind CSS 4 plugin. Its peer range is `^4.3.5`, with `4.3.5` as the verified baseline. |
| `abgin` | `abgin-0.1.0.tgz` | The root export is the browser-ready module with `start()`. `/manifest.json` describes the packaged files. |

## Load styles and behavior

In a bundled reading page, import Standard CSS and opt into the article and example styles you use.

```css
@import "@abgin/css/standard.css";
@import "@abgin/css/prose.css";
@import "@abgin/css/components/code.css";
@import "@abgin/css/components/kbd.css";
```

For selective CSS, start with `/layers.css`, `/tokens.css`, and `/base.css`. Add `/utilities.css`, theme
files under `/themes/`, and individual `/components/*.css` as needed. Add `/background.css` for decorative
scenes. `/abgin.css` includes Standard and CSS Glass together. For a selective Glass build, use `/glass.css`
or the matching `/glass/base.css` and component files under `/glass/`. Apply `data-appearance="glass"`
where the page uses that appearance. The `abgin` package exports the same named CSS subpaths, including
`/abgin.css`, `/standard.css`, and the optional sheets. When serving its standalone module directly, retain
the `chunks/` directory next to `abgin.js`.

On an enhanced page, mount the behavior on its component and release it when the view is removed.

```js
import { tabs } from "@abgin/ui/tabs";

const exampleTabs = document.querySelector("#example-tabs");
if (exampleTabs) tabs.mount(exampleTabs);
// On teardown, call tabs.unmount(exampleTabs) for the mounted element.
```

The `examples/documentation/` fixture in the pinned Core source shows the selective CSS, standalone, and
Tailwind setups against the same markup. Use the [documentation consumption guide](documentation-consumption-guide.md)
to keep examples and their API references aligned with the package candidate.
