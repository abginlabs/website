// The photographs of the switches. They are rendered with Blender; the scenes are kept with the plan of the website.
import { byName } from "../docs/by-name";

const files = byName(
  import.meta.glob<string>("../../assets/styles/*.webp", {
    eager: true,
    query: "?url",
    import: "default",
  }),
);
export function photo(name: string) {
  const file = files.get(name);
  if (!file) throw new Error(`There is no photograph ${name}.webp in src/assets/styles.`);
  return file;
}
