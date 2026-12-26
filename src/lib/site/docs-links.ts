// Where the generators find the pages of the newest documentation.
import { documentationPage, documentationVersions } from "../documentation-context";

const { documentation } = documentationPage(documentationVersions.default.id, "/docs/");
const routes = new Map(
  [...documentation.pages, ...documentation.entries].map(({ id, route }) => [id, route]),
);

/** The address of a page of the documentation. A page that isn't there fails the build. */
export function docsLink(id: string): string {
  const route = routes.get(id);
  if (!route) throw new Error(`The documentation has no page "${id}"`);
  return route;
}

/** The page of each widget, by the name the widget has in its package. */
export const widgetPages = Object.fromEntries(
  [...routes].flatMap(([id, route]) =>
    id.startsWith("widget-") ? [[id.slice("widget-".length), route]] : [],
  ),
);
