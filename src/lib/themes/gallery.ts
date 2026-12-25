// The twenty themes as twenty characters: what each one promises, where it comes from, and who it was made for.
import { encode, startOf } from "../../scripts/themes/generator/draft";
import type { StyleId } from "../home/content";
import { ownTheme, themes as known } from "../docs/looks";

export const feelings = ["Trust", "Calm", "Warmth", "Joy", "Care", "Worth"] as const;
export type Feeling = (typeof feelings)[number];

/** The one piece of a real app that each room shows. */
export type Piece =
  | { kind: "figure"; figure: string; text: string }
  | { kind: "progress"; value: number; from: string; to: string }
  | { kind: "slider" | "stepper"; label: string; value: number }
  | { kind: "choice"; label: string; items: readonly string[]; chosen: number }
  | { kind: "switches"; items: readonly (readonly [string, boolean])[] }
  | { kind: "people"; items: readonly string[]; text: string }
  | { kind: "stars"; value: number; text: string };

export interface Character {
  /** The name of the room, and its place in the address. */
  readonly id: string;
  /** The name the theme had in older packages. */
  readonly was?: string;
  readonly name: string;
  readonly meaning: string;
  readonly promise: string;
  readonly story: string;
  readonly madeFor: string;
  readonly feels: readonly Feeling[];
  /** What the photograph shows. */
  readonly photo: string;
  /** The room is dark, so its words and its card are light ones. */
  readonly night?: true;
  readonly wide?: true;
  /** The style its card wears. */
  readonly style: StyleId;
  readonly card: { title: string; note: string; piece: Piece; action: string };
}

export interface Family {
  readonly id: string;
  readonly title: string;
  readonly text: string;
  readonly members: readonly Character[];
}

export const families: readonly Family[] = [
  {
    id: "mine",
    title: "From the mine",
    text: "Stones and metals. Colors that took their time.",
    members: [
      {
        id: "lajevard",
        name: "Lajevard",
        meaning: "lapis lazuli",
        promise: "Trust, in one color.",
        story:
          "Painters once paid more for lapis than for gold, and saved it for what mattered most. Lajevard keeps that habit. One deep blue, used with care, and people believe what stands next to it.",
        madeFor: "Banks, law firms, and software people rely on",
        feels: ["Trust"],
        photo: "A long-necked bottle of deep blue glass with a gold ring",
        night: true,
        wide: true,
        style: "standard",
        card: {
          title: "To Mina Rahimi",
          note: "Arrives today",
          piece: { kind: "figure", figure: "€1,240", text: "From your main account" },
          action: "Send money",
        },
      },
      {
        id: "firuzeh",
        name: "Firuzeh",
        meaning: "turquoise",
        promise: "Take a breath.",
        story:
          "Builders put turquoise on domes so that people would look up. On a screen Firuzeh does the same. It clears the air and lowers the voice.",
        madeFor: "Clinics, wellbeing and spas",
        feels: ["Calm", "Care"],
        photo: "A turquoise glass jug with a thin spout",
        style: "standard",
        card: {
          title: "Dr. Amini",
          note: "Thursday, 12 March",
          piece: {
            kind: "choice",
            label: "Time",
            items: ["9:00", "10:30", "14:00"],
            chosen: 1,
          },
          action: "Book a visit",
        },
      },
      {
        id: "zomorrod",
        name: "Zomorrod",
        meaning: "emerald",
        promise: "Quietly worth it.",
        story:
          "No emerald is perfect. Jewelers call the marks inside it a garden, and love it for them. Zomorrod is deep, a little private, and in no hurry.",
        madeFor: "Private banking, hotels, and things built to last",
        feels: ["Trust", "Worth"],
        photo: "A green glass bottle cut like an emerald",
        night: true,
        style: "standard",
        card: {
          title: "Savings",
          note: "This year",
          piece: { kind: "figure", figure: "$82,400", text: "4.2% more than in spring" },
          action: "Add to it",
        },
      },
      {
        id: "zarin",
        name: "Zarin",
        meaning: "golden",
        promise: "Make it an occasion.",
        story:
          "Gold doesn't rust. That's why people give it on the days they want to keep. Zarin has the warmth of old gold without the glitter, and everything it touches feels like a present.",
        madeFor: "Jewelers, weddings and gift shops",
        feels: ["Warmth", "Worth"],
        photo: "A honey-colored glass chalice",
        style: "standard",
        card: {
          title: "Ring, 18 karat",
          note: "Engraved by hand",
          piece: { kind: "stars", value: 5, text: "212 reviews" },
          action: "Add to bag",
        },
      },
      {
        id: "simin",
        name: "Simin",
        meaning: "silvery",
        promise: "Let the work shine.",
        story:
          "Silver gives back more light than any other metal and keeps none for itself. Simin steps aside in the same way. White plates, and one blue lamp that says where to look.",
        madeFor: "Tools, instruments and dashboards",
        feels: ["Trust"],
        photo: "An oil lamp of pale glass on a silver foot",
        style: "skeuo",
        card: {
          title: "Studio light",
          note: "Desk, left side",
          piece: { kind: "slider", label: "Brightness", value: 64 },
          action: "Save the scene",
        },
      },
    ],
  },
  {
    id: "garden",
    title: "From the garden",
    text: "Flowers, and the first green of the year. Colors that can't wait.",
    members: [
      {
        id: "arghavan",
        name: "Arghavan",
        meaning: "Judas tree blossom",
        promise: "Be the one they talk about.",
        story:
          "The Judas tree doesn't wait for its leaves. It flowers on bare branches, before anything else dares to. Arghavan is for people who go first and enjoy being seen.",
        madeFor: "Music, events and young brands",
        feels: ["Joy"],
        photo: "A pink blossoming branch in a small peach-colored bottle",
        wide: true,
        style: "standard",
        card: {
          title: "Night garden",
          note: "Friday, 21:00",
          piece: { kind: "stepper", label: "Tickets", value: 2 },
          action: "Get tickets",
        },
      },
      {
        id: "golnar",
        name: "Golnar",
        meaning: "pomegranate blossom",
        promise: "Say it from the heart.",
        story:
          "A red flower that is going to be a fruit. Golnar has the pulse of red and none of its alarm, so it can ask people to care, to give, or to fall in love.",
        madeFor: "Charities, dating and food",
        feels: ["Joy", "Care"],
        photo: "A red glass cup shaped like an open flower",
        style: "standard",
        card: {
          title: "Books for Shiraz",
          note: "9 days left",
          piece: { kind: "progress", value: 72, from: "$7,200", to: "$10,000" },
          action: "Give $20",
        },
      },
      {
        id: "nilufar",
        name: "Nilufar",
        meaning: "water lily",
        promise: "Play, every day.",
        story:
          "The water lily opens in the morning, closes at night, and does it again tomorrow. Cobalt, magenta and purple keep that rhythm here. Bright enough for a game, steady enough for a habit.",
        madeFor: "Learning, games and daily apps",
        feels: ["Joy"],
        photo: "A cobalt blue bowl with the petals of a water lily",
        style: "jelly",
        card: {
          title: "Day 12",
          note: "Your longest run yet",
          piece: { kind: "progress", value: 80, from: "8 words", to: "10 words" },
          action: "Keep going",
        },
      },
      {
        id: "banafsheh",
        name: "Banafsheh",
        meaning: "violet",
        promise: "For those who look closer.",
        story:
          "Violets grow in the shade, and people find them by their scent. Banafsheh keeps its voice low and its colors deep. It's made for ideas that need a quiet room.",
        madeFor: "Books, meditation and creative tools",
        feels: ["Calm"],
        photo: "A single violet in a purple glass vase",
        night: true,
        style: "standard",
        card: {
          title: "Evening practice",
          note: "Chapter 4",
          piece: {
            kind: "choice",
            label: "Length",
            items: ["5 min", "10 min", "20 min"],
            chosen: 1,
          },
          action: "Begin",
        },
      },
      {
        id: "sabzeh",
        name: "Sabzeh",
        meaning: "the new green of spring",
        promise: "Start fresh.",
        story:
          "Before the new year, families in Iran grow a dish of green sprouts on the windowsill. It takes two weeks and a little faith. Sabzeh is the color of that morning.",
        madeFor: "Groceries, sport and new beginnings",
        feels: ["Joy"],
        photo: "Green glass sprouts growing in a low bowl",
        style: "standard",
        card: {
          title: "Weekly box",
          note: "Comes on Saturday",
          piece: { kind: "stepper", label: "People", value: 3 },
          action: "Order the box",
        },
      },
    ],
  },
  {
    id: "workshop",
    title: "From the workshop",
    text: "Glass, shell and wood. Colors that pass through somebody's hands.",
    members: [
      {
        id: "abgineh",
        name: "Abgineh",
        meaning: "glass",
        promise: "Show what's inside.",
        story:
          "Abgineh is an old Persian word for glass, and our own name comes from it. A clear gray, one steady blue, and nothing between people and what you made. Every project starts with this one, and many stay.",
        madeFor: "Any product that wants to be itself",
        feels: ["Trust"],
        photo: "A swan-necked bottle of clear lilac glass",
        wide: true,
        style: "standard",
        card: {
          title: "Your team",
          note: "Design",
          piece: { kind: "people", items: ["MR", "JK", "SA"], text: "3 people" },
          action: "Invite someone",
        },
      },
      {
        id: "sadaf",
        name: "Sadaf",
        meaning: "mother-of-pearl",
        promise: "Soft on purpose.",
        story:
          "A shell makes mother-of-pearl on the inside, one thin layer at a time, where nobody looks. Sadaf takes care in the same way. Lilac, pink and teal, and no hard edge anywhere.",
        madeFor: "Families, beauty and care",
        feels: ["Care"],
        photo: "A lilac glass vessel with the ribs of a shell",
        style: "clay",
        card: {
          title: "Nap time",
          note: "Little bear room",
          piece: {
            kind: "switches",
            items: [
              ["Rain sounds", true],
              ["Night light", false],
            ],
          },
          action: "Start",
        },
      },
      {
        id: "abnus",
        name: "Abnus",
        meaning: "ebony",
        promise: "Nothing to add.",
        story:
          "Ebony is so dense that it sinks in water. Abnus is black, white and a little camel, and it carries that weight calmly. Put your best photo on it, and write less.",
        madeFor: "Architecture, fashion and galleries",
        feels: ["Worth"],
        photo: "A square black glass decanter with a camel-colored stopper",
        style: "standard",
        card: {
          title: "Chair no. 7",
          note: "Oak and wool",
          piece: {
            kind: "choice",
            label: "Color",
            items: ["Black", "Sand", "White"],
            chosen: 0,
          },
          action: "Reserve one",
        },
      },
    ],
  },
  {
    id: "table",
    title: "From the table",
    text: "Saffron, roses and pistachios. Colors you can almost taste.",
    members: [
      {
        id: "zaferan",
        name: "Zaferan",
        meaning: "saffron",
        promise: "A little goes a long way.",
        story:
          "It takes about 150 flowers to make one gram of saffron, and one pinch changes the whole dish. Use Zaferan like that. One warm button, and everyone knows where to press.",
        madeFor: "Restaurants, delivery and shops",
        feels: ["Warmth", "Joy"],
        photo: "An orange glass spice jar with a dark lid",
        wide: true,
        style: "standard",
        card: {
          title: "Saffron rice",
          note: "Ready in 25 minutes",
          piece: { kind: "stepper", label: "Plates", value: 2 },
          action: "Order for $24",
        },
      },
      {
        id: "golab",
        name: "Golab",
        meaning: "rosewater",
        promise: "Remembered after you leave.",
        story:
          "Every May the roses near Kashan are picked early in the morning and distilled the same day. Golab is what stays when the flower is gone. Tender, grown-up, and never too sweet.",
        madeFor: "Skincare, perfume and small hotels",
        feels: ["Calm", "Care"],
        photo: "A rose-colored glass sprinkler with a long thin neck",
        style: "standard",
        card: {
          title: "Rose water, 100 ml",
          note: "From this year's roses",
          piece: { kind: "stars", value: 4, text: "86 reviews" },
          action: "Add to bag",
        },
      },
      {
        id: "pesteh",
        name: "Pesteh",
        meaning: "pistachio",
        promise: "Pull up a chair.",
        story:
          "In Iran an open pistachio is called a smiling one. Pesteh is that kind of friendly. Soft green, sand and a touch of mauve, like a table that always has room for one more.",
        madeFor: "Cafés, recipes and communities",
        feels: ["Warmth", "Care"],
        photo: "A pale green glass bottle shaped like a pistachio",
        style: "standard",
        card: {
          title: "Sunday breakfast",
          note: "At Leila's, 10:00",
          piece: { kind: "people", items: ["LB", "OT", "EN"], text: "5 are coming" },
          action: "I'm coming",
        },
      },
    ],
  },
  {
    id: "horizon",
    title: "From the horizon",
    text: "Sea, sand, moon and night. Colors with room in them.",
    members: [
      {
        id: "caspian",
        was: "khazar",
        name: "Caspian",
        meaning: "the sea in the north",
        promise: "Room to think.",
        story:
          "The Caspian is a lake so wide that everyone calls it a sea. These blues run from deep water up to a pale sky and leave space between things. Good for many facts and a clear head.",
        madeFor: "Software, logistics and weather",
        feels: ["Trust", "Calm"],
        photo: "A sea-blue glass bottle with waves going around it",
        wide: true,
        style: "standard",
        card: {
          title: "Container 2841",
          note: "Baku to Anzali",
          piece: { kind: "progress", value: 58, from: "Left Monday", to: "Friday" },
          action: "Follow it",
        },
      },
      {
        id: "kavir",
        name: "Kavir",
        meaning: "the desert",
        promise: "Go further.",
        story:
          "There is so little to look at in the desert that you begin to see everything. Kavir is copper, sand and a long horizon. It makes people want to pack a bag.",
        madeFor: "Travel, outdoors and craft",
        feels: ["Warmth"],
        photo: "An hourglass with copper ends and orange sand",
        style: "standard",
        card: {
          title: "Three nights in Yazd",
          note: "12 to 15 April",
          piece: { kind: "stepper", label: "Travelers", value: 2 },
          action: "See the rooms",
        },
      },
      {
        id: "mahtab",
        name: "Mahtab",
        meaning: "moonlight",
        promise: "Almost nothing, done well.",
        story:
          "Moonlight is the light of the sun, borrowed and made gentle. Mahtab stays close to pure white and adds a breath of aqua, so that numbers and faces come first.",
        madeFor: "Health, sleep and quiet tools",
        feels: ["Calm", "Worth"],
        photo: "A round, flat flask of pale aqua glass, like a full moon",
        style: "neumorphism",
        card: {
          title: "Last night",
          note: "Better than Tuesday",
          piece: { kind: "figure", figure: "7 h 42", text: "Asleep by 23:10" },
          action: "See the week",
        },
      },
      {
        id: "yalda",
        name: "Yalda",
        meaning: "the longest night",
        promise: "Stay a little longer.",
        story:
          "On the longest night of the year, families in Iran stay up together with pomegranates, candles and poems until the light comes back. Yalda is that room. Dark outside, gold and red inside.",
        madeFor: "Films, stories and evenings",
        feels: ["Warmth", "Worth"],
        photo: "A red glass pomegranate in front of a glowing golden moon",
        night: true,
        wide: true,
        style: "standard",
        card: {
          title: "The long way home",
          note: "Tonight, 21:00",
          piece: { kind: "stars", value: 5, text: "Drama, 1 h 52" },
          action: "Watch it",
        },
      },
    ],
  },
];

export const characters = families.flatMap(({ members }) => members);

/** The name to write in `data-theme`. The built-in theme has two: `light` and `dark`. */
const names = new Set(known.map(({ name }) => name));
export const themeOf = ({ id, was }: Character) => (was && !names.has(id) ? was : id);
export const wears = (character: Character, night = character.night === true) => {
  const mode = night ? "dark" : "light";
  return character.id === ownTheme ? mode : `${themeOf(character)}-${mode}`;
};
/** The generator with this theme on the bench. */
export const generatorOf = (character: Character) =>
  `/themes/generator/?t=${encode(
    startOf(character.id === ownTheme ? undefined : themeOf(character), `my-${character.id}`),
  )}${character.night ? "&mode=dark" : ""}`;

// A theme that ships before its room is ready doesn't stop the site from building, but somebody should know.
const shown = new Set(characters.map(themeOf));
for (const name of names)
  if (!shown.has(name)) console.warn(`The themes page has no room for ${name} yet.`);
