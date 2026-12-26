// The one menu of the website. Every bar shows these links in this order; only its look belongs to the page.
import { documentationVersions } from "../documentation-context";

export interface MenuLink {
  name: string;
  href: string;
  /** `page` for the page itself, `location` for a page below it. */
  current: "page" | "location" | undefined;
}

/** An older version of the documentation leads to its own first page. */
function documentationOf(path: string) {
  const version = documentationVersions.contexts
    .filter(({ docsNamespace }) => path.startsWith(docsNamespace))
    .sort((a, b) => b.docsNamespace.length - a.docsNamespace.length)[0];
  return (version ?? documentationVersions.default).docsNamespace;
}

/** The menu, seen from one page. */
export function menuFor(pathname: string): MenuLink[] {
  const path = pathname.replace(/\/?$/, "/");
  const docs = documentationOf(path);
  return (
    [
      ["Docs", docs, [docs, "/changelog/"]],
      ["Styles", "/styles/", ["/styles/"]],
      ["Themes", "/themes/", ["/themes/"]],
      ["Widgets", "/widgets/", ["/widgets/"]],
    ] as const
  ).map(([name, href, within]) => ({
    name,
    href,
    current:
      path === href
        ? "page"
        : within.some((start) => path.startsWith(start))
          ? "location"
          : undefined,
  }));
}
