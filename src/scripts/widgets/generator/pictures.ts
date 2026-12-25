// The pictures people bring. They never leave the browser: the code gets only the name of the file.

import { pictures } from "virtual:abgin/pictures";
import { luminance, mean, srgbToOklch, type Oklch, type Rgb } from "./color";
import { S } from "./store";

/** The photos people can try. A widget's own sample names three more, which are some of the same. */
export const SAMPLES: Readonly<Record<string, string>> = pictures;
const STAND_INS: Readonly<Record<string, string>> = {
  "photo.jpg": "lake.jpg",
  "cover.jpg": "tulips.jpg",
  "story.jpg": "field.jpg",
};
export const urlOf = (name: string): string =>
  S.pictures[name] ?? SAMPLES[STAND_INS[name] ?? name] ?? name;
/** In the preview the name of a file becomes the picture itself. */
export const resolve = (value: string): string =>
  urlOf(value) !== value
    ? urlOf(value)
    : value.replace(/url\((["']?)([^"')]+)\1\)/g, (all, _, name: string) =>
        urlOf(name) === name ? all : `url("${urlOf(name)}")`,
      );

const load = (source: string): Promise<HTMLImageElement> =>
  new Promise((done, fail) => {
    const image = new Image();
    image.onload = () => {
      done(image);
    };
    image.onerror = () => {
      fail(new Error("not a picture"));
    };
    image.src = source;
  });
interface Drawn {
  readonly canvas: HTMLCanvasElement;
  readonly pixels: ImageData;
}
/** The picture no larger than `most`, on white unless it may be clear. */
function draw(image: HTMLImageElement, most: number, clear = false): Drawn {
  const [width, height] = [image.naturalWidth || 400, image.naturalHeight || 400];
  const scale = Math.min(1, most / Math.max(width, height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(width * scale));
  canvas.height = Math.max(1, Math.round(height * scale));
  const pen = canvas.getContext("2d", { willReadFrequently: true });
  if (!pen) throw new Error("no canvas");
  if (!clear) {
    pen.fillStyle = "white";
    pen.fillRect(0, 0, canvas.width, canvas.height);
  }
  pen.drawImage(image, 0, 0, canvas.width, canvas.height);
  return { canvas, pixels: pen.getImageData(0, 0, canvas.width, canvas.height) };
}

/** Takes a file, makes it small enough to keep, and gives its name. */
export async function add(file: File): Promise<string> {
  if (!file.type.startsWith("image/"))
    throw new Error("This is not a picture. Choose a JPEG, PNG, WebP, GIF or SVG.");
  const url = URL.createObjectURL(file);
  let image: HTMLImageElement;
  try {
    image = await load(url);
  } catch {
    throw new Error("The browser can't open this picture. Try a JPEG or a PNG.");
  } finally {
    setTimeout(() => {
      URL.revokeObjectURL(url);
    }, 1000);
  }
  const mayBeClear = /png|webp|gif|svg/.test(file.type);
  const { canvas, pixels } = draw(image, 1400, mayBeClear);
  const clear = mayBeClear && pixels.data.some((value, i) => i % 4 === 3 && value < 250);
  const data = canvas.toDataURL(clear ? "image/webp" : "image/jpeg", 0.85);
  const [, title = "", end = "jpg"] = /^(.*?)(?:\.(\w+))?$/.exec(file.name) ?? [];
  const base =
    title
      .toLowerCase()
      .replace(/[^\p{L}\p{N}]+/gu, "-")
      .replace(/^-|-$/g, "") || "picture";
  let name = `${base}.${end.toLowerCase()}`;
  for (let i = 2; name in SAMPLES || (S.pictures[name] ?? data) !== data; i++)
    name = `${base}-${i}.${end.toLowerCase()}`;
  S.pictures[name] = data;
  return name;
}

const small = new Map<string, ImageData>();
/** The picture in a few pixels, to read its colors and to measure words on it. */
export async function pixels(name: string): Promise<ImageData> {
  const known = small.get(name);
  if (known) return known;
  const made = draw(await load(urlOf(name)), 220).pixels;
  small.set(name, made);
  return made;
}
export const rgbAt = ({ data }: ImageData, at: number): Rgb => [
  (data[at] ?? 0) / 255,
  (data[at + 1] ?? 0) / 255,
  (data[at + 2] ?? 0) / 255,
];

/** Up to five colors the picture is made of, the strongest first. */
export async function colorsOf(name: string): Promise<Oklch[]> {
  const image = await pixels(name);
  const boxes = new Map<string, Oklch[]>();
  for (let at = 0; at < image.data.length; at += 16) {
    const color = srgbToOklch(rgbAt(image, at));
    const light = Math.round(color.l * 4);
    const key = color.c < 0.03 ? `gray ${light}` : `${Math.round(color.h / 36) % 10} ${light}`;
    const box = boxes.get(key);
    if (box) box.push(color);
    else boxes.set(key, [color]);
  }
  const all = [...boxes.values()]
    .map((colors) => ({ color: mean(colors), count: colors.length }))
    .sort((a, b) => b.count * (0.35 + b.color.c * 8) - a.count * (0.35 + a.color.c * 8));
  const chosen: Oklch[] = [];
  const near = (a: Oklch, b: Oklch): boolean =>
    Math.abs(a.l - b.l) < 0.12 && Math.abs(((a.h - b.h + 540) % 360) - 180) < 24;
  for (const { color } of all)
    if (chosen.length < 5 && !chosen.some((other) => near(other, color))) chosen.push(color);
  return chosen;
}

/** How bright the picture is on the whole, from 0 to 1. */
export async function brightness(name: string): Promise<number> {
  const image = await pixels(name);
  let [sum, count] = [0, 0];
  for (let at = 0; at < image.data.length; at += 28) {
    sum += luminance(rgbAt(image, at - (at % 4)));
    count++;
  }
  return sum / (count || 1);
}
