---
id: "start"
route: "/docs/start/"
title: "Start a new app"
description: "Make a new app with one command: pick a starter and a style, and open it."
kind: "guide"
category: "Getting started"
order: 1
sourcePath: "packages/create/README.md"
sourceRevision: "e62ee81f59eb0713dc1db9c462a1bb31a2dee409"
frameworkVersion: "0.5.0"
releaseStatus: "stable"
---
# @abgin/create

Start a new Abgin app with one command:

```sh
npm create @abgin@latest my-app
cd my-app
npm install
npm run dev
```

It asks which starter and which look you want, writes a small [Vite](https://vite.dev) project into `my-app`, and tells you what to
type next. About a minute later the app is running in your browser.

## The starters

| Starter | Name | What you get |
| --- | --- | --- |
| Phone app | `app` | Fern, a plant care app for phones: screens that slide, sheets, swipe actions, a tab bar, and a switch between English and Persian. |
| Dashboard | `dashboard` | The back office of a small shop: a sidebar, figures, a sales chart, best sellers, and a table of orders with search, pages, and a menu on each row. |
| Landing page | `landing` | A product page: a hero, features, steps, stories, prices that switch between monthly and yearly, questions, and a sign-up form. |

Every starter works in all six looks, in light and dark, and on a phone. Each one is an example page of this
repository with its own browser tests, so a new app starts from a page that is checked for accessibility in every look.

## The looks

| Look | Name | What it is |
| --- | --- | --- |
| Standard | `standard` | Clean and quiet, for any app. |
| Glass | `glass` | Bars, menus and cards of see-through glass over a colorful page. |
| Neumorphism | `neumorphism` | Soft plastic: things rise out of the page and press into it. |
| Clay | `clay` | Puffy modelling clay in cheerful colors. |
| Jelly | `jelly` | See-through jelly sweets that squash and wobble. |
| Skeuo | `skeuo` | Studio hardware: keys that travel, knobs, and metal plates. |

The app opens in the look you pick, and its look switch offers Standard and that look. Standard comes from `@abgin/css`
and Glass from [@abgin/styles](../styles/README.md). For the other four, the app also loads the style's stylesheet, a
small script for the light that follows the mouse, and the Nunito font for Clay and Jelly.

To change the look later, change `data-style` on the `<html>` tag and the lines in `src/main.ts` that name the style.

## Options

```sh
npm create @abgin@latest my-shop -- --template dashboard --style clay --color "oklch(55% 0.17 38)"
```

| Option | What it does |
| --- | --- |
| `--template <name>` | Picks the starter without asking: `app`, `dashboard`, or `landing`. |
| `--style <name>` | Picks the look without asking: `standard`, `glass`, `neumorphism`, `clay`, `jelly`, or `skeuo`. |
| `--color <color>` | Makes `src/theme.css` from your brand color, such as `oklch(62% 0.21 255)`; a hex you paste becomes the same color in `oklch()`. Buttons, links, focus rings, and charts follow it, in light and dark. |
| `--force` | Writes into a folder that already has files. Files with the same names are replaced. |
| `--help`, `--version` | Shows the help or the version. |

The `--` passes the options through `npm create` to this command. With pnpm, Yarn, or Bun, use `pnpm create @abgin`,
`yarn create @abgin`, or `bun create @abgin` instead; the command then prints that tool's install and run commands.

When nobody is at the keyboard, as in a script or CI, the command doesn't ask: it uses `my-abgin-app`, the `app`
starter and the Standard look unless you name them.

## What's in a new app

| File | What it holds |
| --- | --- |
| `index.html` | The page: Abgin components written as plain HTML. |
| `src/main.ts` | The Abgin stylesheets, then the code that fills the page and makes it work. |
| `src/style.css` | The layout of this page. Abgin draws the components. |
| `src/theme.css` | Your colors, corners, density, glass, and motion. Empty means Abgin's built-in themes. |
| `src/icons.ts` | The icons, drawn wherever the page says `data-icon`. Use any icon set the same way. |
| `README.md` | Where everything is, and how to make it yours. |

The app depends on `@abgin/css`, `@abgin/styles`, `@abgin/core`, and `@abgin/ui` at the same version as this command,
and on Vite and TypeScript for building.

## From code

The same thing without the questions, for tools of your own:

```ts
import { createApp, starters, styles } from "@abgin/create";

starters(); // [{ name: "app", title: "Phone app", ... }, ...]
styles(); // [{ name: "standard", title: "Standard", ... }, ...]
const app = createApp({ directory: "my-shop", template: "dashboard", style: "clay", color: "oklch(55% 0.17 38)" });
app.files; // [".gitignore", "public/favicon.svg", ..., "package.json"]
```

`createApp` throws a readable error, before writing anything, for an unknown starter or look, a color it can't read, or a
folder that isn't empty (pass `overwrite: true` to write into it anyway).

## License

MIT
