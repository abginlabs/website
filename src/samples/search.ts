import { classesOf, each, sizeNames, sizes } from "../lib/docs/parts";
import type { ComponentGuide } from "../lib/docs/sample";

const cities = ["Isfahan", "Kashan", "Shiraz", "Tabriz", "Yazd"];

export const guide: ComponentGuide = {
  lead: "A round field to find something, with a button that clears it.",
  tile: {
    also: "searchbox find",
    size: "small",
  },
  sheets: ["search", "list"],
  kinds: true,
  samples: [
    {
      title: "Basic",
      columns: true,
      code: `<form class="[[search]]" role="search">
  {{search.search-icon}}
  <input class="[[search-input]]" type="search" placeholder="Search" aria-label="Search" />
  <button class="[[search-clear]]" type="reset" aria-label="Clear search"></button>
</form>`,
    },
    {
      title: "Sizes",
      columns: true,
      code: each(
        sizes,
        (
          size,
        ) => `<form class="search [[search-${size}]]" role="search" aria-label="${sizeNames[size]}">
  {{search.search-icon}}
  <input class="search-input" type="search" placeholder="${sizeNames[size]}" aria-label="Search" />
</form>`,
      ),
    },
    {
      title: "Search as you type",
      formerly: ["search-as-people-type"],
      wide: true,
      code: `<form class="search" role="search" aria-label="Cities" id="find">
  {{search.search-icon}}
  <input class="search-input" type="search" placeholder="Search a city" aria-label="Search a city" />
  <button class="search-clear" type="reset" aria-label="Clear search"></button>
</form>
<ul class="list" id="cities">
${cities.map((city) => `  <li><div class="list-item"><span class="list-title">${city}</span></div></li>`).join("\n")}
</ul>

<script type="module">
  const show = (text) => {
    for (const city of cities.children)
      city.hidden = !city.textContent.toLowerCase().includes(text.toLowerCase());
  };
  [[find.oninput]] = ({ target }) => show(target.value);
  [[find.onreset]] = () => show("");
</script>`,
    },
    {
      title: "In a navbar",
      formerly: ["placement"],
      wide: true,
      code: `<nav class="navbar" aria-label="Shop">
  <a class="navbar-brand" href="/">Tulip</a>
  <div class="[[navbar-end]]">
    <form class="search" role="search" aria-label="Shop">
      {{search.search-icon}}
      <input class="search-input" type="search" placeholder="Search the shop" aria-label="Search the shop" />
      <button class="search-clear" type="reset" aria-label="Clear search"></button>
    </form>
  </div>
</nav>`,
    },
  ],
  classes: [
    ["Inside", "search-icon"],
    ["Size", classesOf("search", sizes)],
  ],
  rows: [
    {
      title: "Customize",
      settings: [
        ["--ab-search-bg", "The fill"],
        ["--ab-search-radius", "The corners"],
        ["--ab-search-height", "How tall it is"],
        ["--ab-search-font-size", "The size of the text"],
        ["--ab-search-border", "The line around it"],
        ["--ab-search-shadow", "A shadow under it"],
      ],
    },
    {
      title: "Accessibility",
      points: [
        "Name the input with aria-label. The placeholder is not a name.",
        "The clear button is a real button, so it needs a name too.",
        "It is a real form: Enter sends it, also without a script.",
        'Say how many results there are in a line with role="status" when the list changes.',
      ],
    },
    {
      title: "Right-to-left",
      text: "The magnifying glass moves to the right and the clear button to the left.",
    },
  ],
};
