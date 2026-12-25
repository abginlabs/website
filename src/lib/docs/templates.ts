const files = import.meta.glob<string>("../../assets/docs/templates/*.webp", {
  eager: true,
  query: "?url",
  import: "default",
});

/** The pictures of the templates, by name, style and mode, such as `dashboard-clay-dark`. */
export const templatePictures: Readonly<Record<string, string>> = Object.fromEntries(
  Object.entries(files).map(([file, url]) => [
    file.slice(file.lastIndexOf("/") + 1, -".webp".length),
    url,
  ]),
);
