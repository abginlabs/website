---
id: "chart"
route: "/docs/components/chart/"
title: "Chart"
description: "Use a chart to show a few numbers as a picture: the orders of a week, the revenue of a year, how people pay, or the busy hours of a shop. There are four shapes: bars, a line, a split bar and a heat grid. You write the numbers on one element, and a small script draws them in the look of the page."
kind: "component"
category: "Components"
group: "Data display and layout"
order: 49
sourcePath: "docs/components/chart.md"
sourceRevision: "76fb1a6c60b926caae525ac5d57ca011a01f93e3"
frameworkVersion: "0.5.2"
releaseStatus: "stable"
componentId: "chart"
optional: true
---
# Chart

Use a chart to show a few numbers as a picture: the orders of a week, the revenue of a year, how people pay, or the
busy hours of a shop. There are four shapes: bars, a line, a split bar and a heat grid. You write the numbers on one
element, and a small script draws them in the look of the page.

**Any screen.** A chart is as wide as the place it stands in, and as tall as its size says.

```html
<div
  class="chart chart-bars"
  data-values="240, 310, 180, 420, 390, 150, 280"
  data-labels="Mon, Tue, Wed, Thu, Fri, Sat, Sun"
  aria-label="Orders this week"
></div>
```

[Try it in the playground](../../examples/documentation/playground.html?component=chart), with every shape, color and
size, and its code for HTML, React, and Vue.

`autoInit()` draws every chart on the page, also one that comes in later:

```ts
import { createScope } from "@abgin/core/lifecycle";
import { autoInit } from "@abgin/ui/auto";

autoInit(createScope());
```

Or draw it yourself:

```ts
import { chart } from "@abgin/ui/chart";

for (const element of document.querySelectorAll<HTMLElement>(".chart")) chart.mount(element);
```

The [dashboard starter](../../examples/documentation/dashboard.html#chart) shows the sales of a week, a month or a year.

## Classes

Element: a `<div>` with a name in `aria-label` or `aria-labelledby`. JavaScript: `@abgin/ui/chart` draws the numbers.
[Without a script](#without-a-script) you write the marks yourself.

| Class | Meaning |
|---|---|
| `chart` | Base class |
| `chart-bars` | Values side by side |
| `chart-line` | A value over time, with a wash of its color under it |
| `chart-split` | The parts of a whole, on one bar |
| `chart-heat` | Busy and quiet, as a grid of squares: the more, the stronger the color |
| `chart-days` | With `chart-heat`: a square for each day and a column for each week |
| `chart-values` | The numbers show: on each bar, at the end of a line, or beside each part of a split bar |
| `chart-plain` | No scale and no average beside bars or a line, for a small picture beside a number |
| `chart-primary`, `chart-secondary`, `chart-accent`, `chart-neutral`, `chart-info`, `chart-success`, `chart-warning`, `chart-error` | The color; `primary` is the default |
| `chart-xs`, `chart-sm`, `chart-md`, `chart-lg`, `chart-xl` | The height of bars and lines: 40, 72, 176, 240 or 320 px. `md` is the default. `xs` and `sm` have no scale |
| `chart-scale`, `chart-average`, `chart-legend`, `chart-name`, `chart-name-row` | Parts the script writes: the numbers at the side, the line of the average, the names of the parts of a split bar, and the names over the columns and beside the rows of a heat grid |

## The numbers

| Attribute | What it holds |
|---|---|
| `data-values` | The numbers, split by commas |
| `data-labels` | Their names, in the same order. When a name has a comma in it, write a JSON list: `["Paris, France", "Rome"]` |
| `data-format` | How the numbers are written: `compact` for 12K, `percent` for 0.52 as 52%, or a currency, such as `currency:USD`. They follow the language of the page |
| `data-min`, `data-max` | The ends of the scale. Without them the chart picks round numbers around yours, and bars begin at zero |
| `data-average` | A word, such as `Avg`: a dashed line shows the average, with that word beside it |
| `data-current` | The bar that stands out: its name, or `last`. The others go quiet |
| `data-colors` | A color for each number, such as `var(--ab-color-info)` |
| `data-columns`, `data-rows` | The names of the columns and rows of a heat grid |

When an attribute changes, the chart moves to the new numbers. From a script, `setChart` does it in one line:

```ts
import { setChart } from "@abgin/ui/chart";

setChart(document.querySelector("#orders"), [240, 310, 180]);
setChart(document.querySelector("#orders"), [240, 310], ["Mon", "Tue"]);
```

In React and Vue you set the attributes, and the chart follows them:

```jsx
<div className="chart chart-line" data-values={sales.join()} data-labels={months.join()} aria-label="Sales" />
```

Abgin draws the numbers it gets. Where they come from, and how often, is up to your app.

## Bars

Bars compare values side by side. They stand on zero, and a number under zero hangs from it.

```html
<div
  class="chart chart-bars"
  data-format="currency:USD"
  data-values="2400, -900, 1800, 3100, -600, 2500"
  data-labels="Jul, Aug, Sep, Oct, Nov, Dec"
  aria-label="Profit in the last six months"
></div>
```

With `data-current` one bar stands out, such as today, and with `chart-values` each bar carries its number, so there is
no scale at the side:

```html
<div
  class="chart chart-bars chart-values chart-success"
  data-current="last"
  data-values="26, 37, 34, 44, 39, 13, 36"
  data-labels="Mon, Tue, Wed, Thu, Fri, Sat, Sun"
  aria-label="Tickets this week"
></div>
```

## Line

A line shows how one value changes over time. Its scale begins near the smallest number, so a small change can be seen.
The curve goes through every number and never past one, so a hill in the picture is a hill in the data.

```html
<div
  class="chart chart-line"
  data-format="currency:USD"
  data-values="21000, 24500, 23800, 29000, 33500, 31800"
  data-labels="Jan, Feb, Mar, Apr, May, Jun"
  aria-label="Revenue this year"
></div>
```

For a small line beside a number, leave out the scale and the names:

```html
<div class="chart chart-line chart-xs" data-values="5, 9, 7, 12, 8, 15" aria-label="Visitors this week"></div>
```

## Split bar

A split bar shows the parts of a whole. Its parts are steps of one color, from strong to quiet. With `chart-values` each
part gets a row with its number.

```html
<div
  class="chart chart-split chart-values"
  data-format="percent"
  data-values="0.52, 0.26, 0.14, 0.08"
  data-labels="Card, Cash, Wallet, Other"
  aria-label="How people pay"
></div>
```

With `data-max` the parts fill a share of the bar, and with `data-colors` each has a color of its own:

```html
<div
  class="chart chart-split"
  data-max="128"
  data-values="46, 22, 14"
  data-labels="Photos, Apps, Music"
  data-colors="var(--ab-color-info), var(--ab-color-success), var(--ab-color-warning)"
  aria-label="Storage in gigabytes, of 128"
></div>
```

## Heat grid

A heat grid shows when it is busy, and fills the width of its place. The numbers go row by row, and a place with no number, `4, , 7`, keeps an empty square.

```html
<div
  class="chart chart-heat"
  data-values="8, 14, 22, 30, 10, 18, 27, 38, 6, 12, 20, 28"
  data-columns="9:00, 10:00, 11:00, 12:00"
  data-rows="Mon, Tue, Wed"
  aria-label="Customers by day and hour"
></div>
```

Add `chart-days` for a calendar of small squares, one for each day. The numbers then go down, seven days to a column:

```html
<div
  class="chart chart-heat chart-days chart-success"
  data-values="4, 6, 3, 8, 5, 0, 0, 7, 9, 4, 6, 8, 1, 0"
  data-rows="Mon, , Wed, , Fri, , "
  aria-label="Changes a day, in the last two weeks"
></div>
```

A grid with neither names nor `chart-days` has seven columns; `--ab-chart-columns` changes that.

## Without a script

Bars, a split bar and a heat grid are plain CSS. When a server writes the page, it can write the marks too: an `<i>` for
each number with its value in `--ab-chart-value`, and the biggest number in `--ab-chart-max`.

```html
<div class="chart chart-bars chart-values" role="list" aria-label="Orders" style="--ab-chart-max: 420">
  <i role="listitem" style="--ab-chart-value: 240"><span>Mon</span><b>240</b></i>
  <i role="listitem" style="--ab-chart-value: 420"><span>Tue</span><b>420</b></i>
</div>
```

A line needs the script. `linePath` from `@abgin/ui/chart` gives you its SVG path when you draw one on a server.

## How it moves

| Moment | What you see |
|---|---|
| New numbers | Bars, dots, the line and the parts of a split bar move to them (`--ab-chart-duration`), and squares fade |
| Point at a mark | Its name and number show in a [tooltip](tooltip.md). The other bars go quiet; a line shows a dot and a thin line down |

With reduced motion the marks jump to their new numbers.

## Customize it

| Token | Default | What it changes |
|---|---|---|
| `--ab-chart-color` | primary | The color. Set it on one mark for that mark alone |
| `--ab-chart-height` | `11rem` | The height of bars and lines, with their names |
| `--ab-chart-bar` | `2.5rem` | The widest a bar gets |
| `--ab-chart-radius` | `0.375rem` | The corners of bars, squares and the split bar |
| `--ab-chart-line` | `2px` | How thick the line is |
| `--ab-chart-thickness` | `1.25rem` | How thick a split bar is |
| `--ab-chart-scale`, `--ab-chart-names` | `1` | `0` leaves out the scale at the side, or the names under the marks. Set it in a `@container` query for a small place |
| `--ab-chart-columns` | `7` | The columns of a heat grid without names |
| `--ab-chart-square` | `2.5rem` | The tallest a square of a heat grid gets; `1.5rem` with `chart-days`. In a wide place the squares get wider, not taller |
| `--ab-chart-side` | room for a dot | What a line keeps free at its two ends and above and below. `0px` lets it run from edge to edge, for a picture with no dots |
| `--ab-chart-duration`, `--ab-chart-ease` | `--ab-duration-slow`, `--ab-ease-emphasized` | How long marks take to new numbers, and their curve |
| `--ab-chart-value`, `--ab-chart-min`, `--ab-chart-max` | set by the script | The number of a mark, and the ends of the scale |
| `--ab-chart-from` | set by the script | On a part of a split bar: where it begins, from `0` to `1`. A shape of your own needs it, such as a ring |

## Style slots

These are [Look Contract](../LOOK_CONTRACT.md) slots. Standard leaves them unset and draws its own look; a style
such as Clay or Skeuo sets them to draw its own.

| Token | Default | What it changes |
|---|---|---|
| `--ab-chart-face`, `--ab-chart-depth` | Unset | A mark: its painted face and its shadow |
| `--ab-chart-track`, `--ab-chart-track-depth` | Unset | The empty part of a split bar: its fill and its shadow |
| `--ab-chart-glow` | Unset | The line: a filter, such as a soft shadow |

## Do and don't

| Do | Don't |
|---|---|
| Say the main thing in words over the chart: "1,970 orders this week, 12% more". | Leave people to add up the bars. |
| Use bars for sums, such as orders a day, and a line for a value that flows, such as a price. | Draw two lines with two scales in one picture. |
| Keep a split bar to five parts, and put the rest into "Other". | Give every bar a color of its own. |
| Use a chart library for zoom, many series, or thousands of points. | Put 200 bars on a phone. |

## Accessibility

- Name the chart with `aria-label` or `aria-labelledby`. It is read as a list: "Orders this week, list, 7 items", then
  each name with its number, also the names the picture has no room for.
- The chart is one stop for the Tab key. The arrow keys go from mark to mark, Home and End to the first and the last, and
  the tooltip shows each one.
- For a small picture whose numbers stand beside it, `role="img"` makes it one image with one name.
- Color is never the only sign. A bar that stands out has a stronger name, the parts of a split bar are named in the same
  order, and each square says its number.
- In forced colors the marks take the text color, and a square of a heat grid fills from its middle: the more, the fuller.

## Direction

Right to left, time runs from the right, the scale stands at the left, and the arrow keys follow the picture. The numbers
take the digits of the page's language.

## Standard and glass

A chart looks the same in both appearances. It is content, not glass.

## Disabled

A chart has no disabled look: it shows numbers, and there is nothing to press.

## Unsupported

Variants and the `pill` and `square` shapes: `--ab-chart-radius` changes the corners.

## Limits

A chart shows one row of numbers, on one scale. For two rows to compare, set two charts under each other with the same
`data-max`. A value and its goal are a [meter](meter.md).
