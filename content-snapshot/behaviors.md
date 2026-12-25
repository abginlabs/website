---
id: "behaviors"
route: "/docs/api/behaviors/"
title: "Interaction behaviors"
description: "Interaction behaviors and accessibility helpers for Standard and Glass. The runtime depends only on @abgin/core. Import individual modules during server rendering and mount behaviors in the browser."
kind: "guide"
category: "API reference"
order: 107
sourcePath: "packages/ui/README.md"
sourceRevision: "43900a482e3ccee70c63caa02ccfa5bdbeba914c"
frameworkVersion: "0.5.1"
releaseStatus: "stable"
---
# @abgin/ui

Interaction behaviors and accessibility helpers for Standard and Glass. The runtime depends only on `@abgin/core`.
Import individual modules during server rendering and mount behaviors in the browser.

See the [component reference](../../docs/components/README.md) and the
[accessibility guide](../../docs/spec/ACCESSIBILITY.md).

## Components

| Import | What it does | Mounted on |
|---|---|---|
| `@abgin/ui/tabs` | Tab keyboard navigation, selection, the indicator, `select(tab)`, and `abgin:select` events | a `tabs` element |
| `@abgin/ui/toolbar` | One Tab stop for a toolbar | a `toolbar` element |
| `@abgin/ui/dropdown` | Menu buttons, menus, submenus, and panels | the document, once |
| `@abgin/ui/popover` | `aria-expanded` synchronization, fallback positioning, and cleanup when an opener or popover is removed | the document, once |
| `@abgin/ui/tooltip` | Tooltips with configurable `delay` and `linger` in `tooltips(root, scope, options)` | the document, once |
| `@abgin/ui/modal`, `@abgin/ui/drawer` | Invoker command and `closedby` compatibility, with focus return after dismissal | the document, once |
| `@abgin/ui/sheet` | Drag a sheet up to full height and down to close, `setExpanded(sheet)`, and `abgin:sheet` events, with the compatibility of the modal | the document, once |
| `@abgin/ui/toast` | `createToaster(scope, options)` | created |
| `@abgin/ui/theme-switch` | The light and dark switch: follows the system until you choose, remembers the choice, `restoreTheme()` for no flash on load, and `abgin:theme` events | a button or checkbox with `data-theme-switch` |
| `@abgin/ui/chip-filter` | Brings the whole chosen chip of a row of filters into view, where Safari leaves it partly cut off | a `chip-filter` row |
| `@abgin/ui/chart` | Draws the numbers of `data-values` as bars, a line, a split bar or a heat grid, with a scale of round numbers, and moves them when they change. `setChart(chart, values, labels)` gives it new ones, and `linePath(values)` is the line as an SVG path, for a server | a `chart` element |
| `@abgin/ui/countdown` | Counts down to `data-countdown-to` every second, rolls the digits, writes the numbers in words, and sends `abgin:countdown-end` at zero | a `countdown` element |
| `@abgin/ui/auto` | `autoInit(scope)`: mounts and loads all of these but the toaster, when the page needs them | the document, once |

```ts
import { modal } from "@abgin/ui/modal";
import { tabs } from "@abgin/ui/tabs";

modal.mount(document);
for (const element of document.querySelectorAll<HTMLElement>(".tabs")) tabs.mount(element);
```

### Pages that change

`autoInit(scope, root?)` uses one observer to mount or release behaviors as elements and component classes change.
This covers Livewire morphs, `wire:navigate`, Turbo, htmx, and framework re-renders. Call `auto.refresh(node?)`
when adding a shadow root or replacing the internal elements of a mounted component, such as a tab list.
Repeated refreshes reuse existing mounts. Call `scope.dispose()` during teardown (D-99).

```ts
import { createScope } from "@abgin/core/lifecycle";
import { autoInit } from "@abgin/ui/auto";

const scope = createScope();
const auto = autoInit(scope);
await auto.ready; // what the page contained at the start is mounted
await auto.refresh(host.shadowRoot!); // a shadow root
scope.dispose();
```

For components of your own: `@abgin/ui/overlay` (`watchOverlays(root, scope, { selector, open(session) {} })`), `@abgin/ui/position`
(`anchorTo()`, `computePosition()`), and `@abgin/ui/menu` (`menuNavigation()`).

## `@abgin/ui/behavior`

```ts
import { defineBehavior } from "@abgin/ui/behavior";

const disclosure = defineBehavior({
  name: "disclosure",
  setup(element, scope) {
    scope.listen(element, "click", () => {
      element.setAttribute("aria-expanded", String(element.getAttribute("aria-expanded") !== "true"));
    });
  },
});

disclosure.mount(button); // a second mount() of the same element is a no-op
disclosure.unmount(button); // releases every listener and observer registered on the scope
disclosure.prune(); // after a client-side navigation: unmounts elements that left the document
disclosure.dispose(); // unmounts everything; later mount() calls are no-ops
```

## `@abgin/ui/focus`

```ts
import { createScope } from "@abgin/core/lifecycle";
import { rememberFocus, rovingFocus, tabbable } from "@abgin/ui/focus";

const scope = createScope();
// One Tab stop; arrow keys follow the reading direction, which may change at any time.
const toolbar = rovingFocus(element, scope, { items: "button", onMove: (item) => {} });
toolbar.set(item); // the item Tab reaches next
scope.dispose(); // listeners, observer, and tabindex attributes

const memory = rememberFocus(); // before content that takes focus opens, or focused content is removed
memory.restore({ fallback: element }); // only if focus was lost

tabbable(container); // what Tab reaches, in document order; also isFocusable() and isTabbable()
```

Modal content uses `<dialog>` and `showModal()`. The browser makes the background inert. Abgin helps restore focus
on dismissal when needed.

## `@abgin/ui/keyboard`

`navigationIntent(event, { orientation, direction })` returns `next`, `previous`, `first`, `last`, or `null`; the arrow
toward the inline end is `next` in both directions. Modifiers, composition, and handled events are left alone.
`navigationIndex()` applies an intent to a list; `usesArrowKeys()` tells whether an element needs arrow keys itself.

## `@abgin/ui/direction`

`directionOf(element)`, `inlineSign(direction)`, `physicalSide(side, direction)`, `logicalSide(side, direction)`, and
`oppositeSide(side)`, for positioning code. CSS uses logical properties and needs none of it.

## `@abgin/ui/announce`

```ts
import { createAnnouncer } from "@abgin/ui/announce";

const announcer = createAnnouncer(scope); // inside a modal dialog: createAnnouncer(scope, dialog)
announcer.announce("Changes saved"); // { assertive: true } for errors
```

## Clipboard

Enable copying from native buttons. Keep the source visible and selectable so people can copy manually if the browser
denies access. Use a separate, initially empty status region for feedback people can see and hear.

```html
<pre dir="ltr"><code id="install-source">pnpm add abgin</code></pre>
<button type="button" class="btn btn-sm" data-copy-from="install-source" data-copy-status="install-status">
  Copy command
</button>
<p id="install-status" role="status" aria-atomic="true" dir="auto"></p>
```

```ts
import { createScope } from "@abgin/core/lifecycle";
import { mountClipboard } from "@abgin/ui/clipboard";

const scope = createScope();
mountClipboard(document, scope);
```

`data-copy-from` names the source ID in the same document or shadow root. A textarea supplies its current value.
Other elements supply their text content. Use a source that contains only copyable text, especially when a code sample
displays line markers or terminal prompts. Mount with `{ getText: (button) => sourceFor(button) }` to use an
application-owned string synchronously. An empty string is valid. Returning `undefined` uses the referenced source.
Keep the `data-copy-from` attribute on callback-driven buttons. It may be empty when the callback supplies the source.

`data-copy-status` optionally names a separate status region in the same root. Keep that region inside the dialog when
the button is in a modal. Without a status target, the behavior makes a polite announcement in the dialog or root.
The default messages are “Copied.” and “Couldn't copy. Select the text and copy it manually.” Pass
`{ messages: { copied, failed } }` to localize them.

Copy starts from a button activation in a secure context. The browser may still deny access because of permission
settings or an embedding policy. Clipboard sends the supplied string unchanged. The platform can normalize line endings.
A write must resolve before the behavior reports success. The button keeps its focus and any existing selection.

Mount once per document or shadow root. The first mount owns that root until its scope is disposed. Newly inserted
buttons work without another mount. For a shared status target, only the most recent attempt can update feedback.
Teardown removes listeners and pending announcements. An operating-system write already in progress runs to completion.
The module is safe to import during server rendering, and `autoInit()` leaves it opt-in.
