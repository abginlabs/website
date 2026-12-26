// The logos of the frameworks, each one in a block of cut crystal. They are rendered with Blender, and the logo inside
// is the official one, with nothing changed. The scenes are kept with the plan of the website.
import { byName } from "../docs/by-name";

const files = byName(
  import.meta.glob<string>("../../assets/frameworks/*.avif", {
    eager: true,
    query: "?url",
    import: "default",
  }),
);

/** The picture of one framework, by the name of its guide. A guide newer than this website has none yet. */
export const crystal = (id: string) => files.get(id);

const rooms = byName(
  import.meta.glob<string>("../../assets/frameworks/rooms/*.avif", {
    eager: true,
    query: "?url",
    import: "default",
  }),
);
/** The crystal in the room of its color, for a wide window or a tall one. */
export function crystalRoom(id: string, shape: "wide" | "tall") {
  const file = rooms.get(`${id}-${shape}`);
  if (!file)
    throw new Error(`There is no picture ${id}-${shape}.avif in src/assets/frameworks/rooms.`);
  return file;
}
/** The same crystal from one side to the other, picture by picture. Only the part of the room it stands in. */
export const turns = (id: string) =>
  [...rooms.keys()]
    .filter((name) => name.startsWith(`${id}-turn-`))
    .sort()
    .map((name) => rooms.get(name) ?? "");
