// The photos the widgets show here. A widget's own sample names three, which are some of the same.
import { pictures } from "virtual:abgin/pictures";

export const SAMPLES: Readonly<Record<string, string>> = pictures;
const STAND_INS: Readonly<Record<string, string>> = {
  "photo.jpg": "lake.jpg",
  "cover.jpg": "tulips.jpg",
  "story.jpg": "field.jpg",
};
/** The address of a photo by its file name. A name nobody knows stays as it is. */
export const pictureOf = (name: string): string => SAMPLES[STAND_INS[name] ?? name] ?? name;
