// The places outside the documentation that search leads to: the pages, both generators, every style, every theme.
import { materials } from "../styles/gallery";
import { characters } from "../themes/gallery";

/** `words` are other words that people look for it with. */
export interface Place {
  title: string;
  category: string;
  href: string;
  text: string;
  words: string;
}

export const places: readonly Place[] = [
  {
    title: "Styles",
    category: "Page",
    href: "/styles/",
    text: "Six ideas of what a page is made of, and when to choose which.",
    words: "style design look material",
  },
  {
    title: "Themes",
    category: "Page",
    href: "/themes/",
    text: "Twenty themes, each with a character and someone it was made for.",
    words: "theme color colors palette",
  },
  {
    title: "Widgets",
    category: "Page",
    href: "/widgets/",
    text: "All widgets on one page, live and in every size.",
    words: "widget gadget dashboard",
  },
  {
    title: "Laravel",
    category: "Page",
    href: "/laravel/",
    text: "Abgin for Blade and Livewire: the view you write beside the page people open.",
    words: "laravel blade livewire php framework",
  },
  {
    title: "React",
    category: "Page",
    href: "/react/",
    text: "Abgin for React: a component as code and as a screen, both alive.",
    words: "react jsx classname server components ssr framework",
  },
  {
    title: "Vue",
    category: "Page",
    href: "/vue/",
    text: "Abgin for Vue: plain templates, v-model on every field, an empty style block.",
    words: "vue sfc v-model template framework",
  },
  {
    title: "Theme generator",
    category: "Generator",
    href: "/themes/generator/",
    text: "Start from a color you love and take the theme with you.",
    words: "make create builder color colors palette custom",
  },
  {
    title: "Widget generator",
    category: "Generator",
    href: "/widgets/generator/",
    text: "Make a widget yours and copy its HTML.",
    words: "make create builder gadget custom",
  },
  ...materials.map(({ id, name, belief }) => ({
    title: name,
    category: "Style",
    href: `/styles/#${id}`,
    text: belief,
    words: "",
  })),
  ...characters.map(({ id, name, meaning, promise, feels }) => ({
    title: name,
    category: "Theme",
    href: `/themes/#${id}`,
    text: promise,
    words: [meaning, ...feels].join(" "),
  })),
];
