// Everything the styles page says: what each style believes, what it is good at, and when to leave it alone.
import type { StyleId } from "../home/content";

export interface Material {
  readonly id: StyleId;
  readonly name: string;
  /** Its philosophy in one breath. */
  readonly belief: string;
  readonly story: string;
  /** How it treats the three things every style has to decide. */
  readonly light: string;
  readonly depth: string;
  readonly touch: string;
  readonly uses: readonly string[];
  /** When another style does the job better. */
  readonly leave: string;
  /** What the close photograph shows. */
  readonly photo: string;
  /** The piece of an app that shows it at work. */
  readonly work: string;
}

export const materials: readonly Material[] = [
  {
    id: "standard",
    name: "Standard",
    belief: "Say it, then step aside.",
    story:
      "Flat color, clean edges, and a shadow only under things that really float. People who spend eight hours a day in an app don’t want to admire it. They want to find the number and go home.",
    light: "None. A surface is one color, from edge to edge.",
    depth: "A thin line, or one step of gray.",
    touch: "The color answers, and nothing else moves.",
    uses: [
      "Invoices, admin desks and long tables",
      "Documentation, news and forms",
      "Anything people keep open all day",
    ],
    leave: "people should fall in love before they read.",
    photo: "The knob of the switch in matte white on flat, clean orange.",
    work: "Friday, 4 pm. Two clients are late, and you want to go home.",
  },
  {
    id: "glass",
    name: "Glass",
    belief: "What is behind it matters.",
    story:
      "Glass has no color of its own. It borrows one from the photo, the song or the map underneath, and bends it a little at the edges. The content stays the star, and the controls float above it like a lens.",
    light: "It passes through, and bends on the way.",
    depth: "You can see what it covers.",
    touch: "It glows where your finger is.",
    uses: [
      "Music, photos and film",
      "Maps, weather and travel",
      "Bars and menus that float over content",
    ],
    leave: "the page behind it is plain white. Glass needs something to look at.",
    photo: "The knob of the switch in clear glass, with a yellow disc bent in its rim.",
    work: "Late evening. The song matters, the player doesn’t.",
  },
  {
    id: "neumorphism",
    name: "Neumorphism",
    belief: "Everything is one sheet.",
    story:
      "Nothing is placed on the page. It is pressed out of it. One lamp stands at the top left, and its light and shadow do all the drawing. The result is so quiet that people lower their voice.",
    light: "One lamp, always from the same side.",
    depth: "Raised is ready. Sunken is chosen.",
    touch: "It goes in, like a key in soft plaster.",
    uses: [
      "Heating, lamps and the rest of the house",
      "Sleep, breathing and health",
      "Small tools with a few big controls",
    ],
    leave: "one screen has fifty things to press.",
    photo: "The knob of the switch, pressed out of the same pale sheet as everything around it.",
    work: "Seven in the morning. The house is still asleep.",
  },
  {
    id: "clay",
    name: "Clay",
    belief: "Made by hand, for hands.",
    story:
      "Thick, round and a little uneven. Nobody was ever afraid of clay, so nobody is afraid of pressing the wrong thing. It gives way under a finger and comes back, and that small joke makes people try once more.",
    light: "Soft, as in a room with big windows.",
    depth: "Everything is thick enough to pick up.",
    touch: "It squashes, then comes back.",
    uses: [
      "Learning, and apps for children",
      "Welcome screens, quizzes and first steps",
      "Shops and brands that like to smile",
    ],
    leave: "the news is bad. Nobody wants a sad letter in clay.",
    photo: "The knob of the switch, a ball of cream clay pressed into orange clay.",
    work: "After school. One more question, then outside.",
  },
  {
    id: "jelly",
    name: "Jelly",
    belief: "It should wobble.",
    story:
      "Wet, deep and full of light. Jelly never simply changes. It leans, wobbles over and settles, so every tap feels like something happened. Use it where a tap should make people happy.",
    light: "It goes in, wanders around, and comes out warmer.",
    depth: "You look into it, not at it.",
    touch: "It wobbles, then settles.",
    uses: ["Games, points and rewards", "Food, drinks and sweets", "The one moment worth a party"],
    leave: "people repeat the same step a hundred times a day.",
    photo: "The knob of the switch, a drop of clear jelly in orange jelly.",
    work: "Thirty degrees outside. Something cold, please.",
  },
  {
    id: "skeuo",
    name: "Skeuo",
    belief: "Your hands already know.",
    story:
      "A knob wants to be turned. A lamp says on or off from across the room. For a hundred years, engineers have taught our hands these shapes. Skeuo only asks the hands to remember.",
    light: "Studio light on brushed metal.",
    depth: "Real parts, with a real gap between them.",
    touch: "Knobs turn, keys click, lamps light up.",
    uses: [
      "Mixers, synths and recorders",
      "Cameras and measuring tools",
      "Panels for machines and cars",
    ],
    leave: "the thing never had a knob in real life.",
    photo: "The knob of the switch in turned steel, with an orange mark and a grip around it.",
    work: "Take four. This is the good one.",
  },
];

export interface Plan {
  readonly making: string;
  readonly style: StyleId;
  readonly why: string;
}

/** What people make, and the style we would start with. */
export const plans: readonly Plan[] = [
  { making: "a music player", style: "glass", why: "The cover deserves the whole screen." },
  { making: "a bank", style: "standard", why: "Money wants a straight answer." },
  { making: "a game", style: "jelly", why: "Every tap should feel like winning a little." },
  {
    making: "a smart home",
    style: "neumorphism",
    why: "A house has few switches. Give them room.",
  },
  { making: "an app for children", style: "clay", why: "Small hands like big, soft things." },
  { making: "a synthesizer", style: "skeuo", why: "Nobody wants to type a filter sweep." },
  { making: "a photo album", style: "glass", why: "The photo is the page." },
  { making: "a juice bar", style: "jelly", why: "It should look like it tastes." },
  { making: "a documentation site", style: "standard", why: "People come for the words." },
  { making: "a sleep app", style: "neumorphism", why: "It is dark, and they are tired." },
  { making: "a language course", style: "clay", why: "Mistakes feel smaller here." },
  { making: "a camera", style: "skeuo", why: "Dials were right the first time." },
];

export const nameOf = (style: StyleId) => materials.find(({ id }) => id === style)?.name ?? "";
