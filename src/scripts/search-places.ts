import type { Place } from "../lib/site/places";
import type { SearchResult } from "./search-results";

/** More of them would push the documentation out of sight. */
const most = 4;
const split = (text: string) => text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];

/** The places outside the documentation that fit the words, the best one first. */
export function findPlaces(query: string, places: readonly Place[]): SearchResult[] {
  const asked = split(query);
  if (asked.join("").length < 2) return [];
  return places
    .flatMap((place) => {
      const title = split(place.title);
      const own = [...title, ...split(place.words)];
      const kind = split(place.category);
      const begins = (all: string[], word: string) => all.some((one) => one.startsWith(word));
      // "Glass style" finds Glass, but "style" alone doesn't find all six.
      if (!asked.every((word) => begins([...own, ...kind], word))) return [];
      if (!asked.some((word) => begins(own, word))) return [];
      const named = asked.filter((word) => begins(title, word)).length;
      const exact = place.title.toLowerCase() === asked.join(" ") ? 1 : 0;
      return [{ place, score: named + exact }];
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, most)
    .map(({ place: { title, category, href, text } }) => ({
      route: href,
      href,
      title,
      category,
      excerpt: text,
    }));
}

/** Search goes on without them if they don't arrive. */
export async function loadPlaces(signal: AbortSignal): Promise<readonly Place[]> {
  try {
    const response = await fetch("/search-places.json", { signal });
    return response.ok ? ((await response.json()) as Place[]) : [];
  } catch {
    return [];
  }
}
