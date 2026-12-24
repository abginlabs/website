// The occasions of the home page, in the order of the year that turns.
import type { ThemeId } from "./content";

export type OccasionId = "newyear" | "valentine" | "nowruz" | "midsummer" | "halloween" | "yalda";

export interface Occasion {
  readonly id: OccasionId;
  readonly name: string;
  /** The day in words, and as month-day for the countdown. */
  readonly when: string;
  readonly date: string;
  /** What the card wears. */
  readonly theme: `${ThemeId}-${"light" | "dark"}`;
}

export const occasions: readonly Occasion[] = [
  { id: "newyear", name: "New Year", when: "1 January", date: "01-01", theme: "lajevard-dark" },
  {
    id: "valentine",
    name: "Valentine’s",
    when: "14 February",
    date: "02-14",
    theme: "golnar-light",
  },
  { id: "nowruz", name: "Nowruz", when: "20 March", date: "03-20", theme: "sabzeh-light" },
  { id: "midsummer", name: "Midsummer", when: "24 June", date: "06-24", theme: "zaferan-light" },
  { id: "halloween", name: "Halloween", when: "31 October", date: "10-31", theme: "zaferan-dark" },
  { id: "yalda", name: "Yalda", when: "21 December", date: "12-21", theme: "yalda-dark" },
];
