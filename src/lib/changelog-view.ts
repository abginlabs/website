/**
 * Presentation of the rendered Changelog: each release's list of changes is sorted into groups by the first word of
 * an entry ("Added …" is new, "Fixed …" is a fix, anything else improves something), so the page can show them the way
 * release notes on a phone do. The wording of every entry stays as written. A release whose list has nested lists or
 * its own subheadings keeps its markup as it is.
 */

export type ChangeKind = "new" | "improved" | "fixed" | "removed";

export interface ChangeGroup {
  kind: ChangeKind;
  label: string;
  entries: string[];
}

export interface ChangelogRelease {
  id: string;
  status: string | undefined;
  heading: string;
  links: string;
  before: string;
  groups: ChangeGroup[] | undefined;
  after: string;
}

const labels: Record<ChangeKind, string> = {
  new: "New",
  improved: "Improved",
  fixed: "Fixed",
  removed: "Removed",
};
const order: ChangeKind[] = ["new", "improved", "fixed", "removed"];

export function changeKind(entry: string): ChangeKind {
  const word = entry
    .replace(/<[^>]*>/g, "")
    .trim()
    .split(/\s+/, 1)[0]
    ?.toLowerCase();
  if (word === "added" || word === "adds" || word === "new") return "new";
  if (word === "fixed" || word === "fixes") return "fixed";
  if (word === "removed" || word === "dropped" || word === "deprecated") return "removed";
  return "improved";
}

function groupEntries(list: string): ChangeGroup[] | undefined {
  if (/<(ul|ol)\b/.test(list)) return undefined;
  const entries = [...list.matchAll(/<li>([\s\S]*?)<\/li>/g)].map((match) => match[1] ?? "");
  if (entries.length === 0 || entries.some((entry) => /<li\b/.test(entry))) return undefined;
  const groups = new Map<ChangeKind, string[]>();
  for (const entry of entries) {
    const kind = changeKind(entry);
    groups.set(kind, [...(groups.get(kind) ?? []), entry.trim()]);
  }
  return order
    .filter((kind) => groups.has(kind))
    .map((kind) => ({
      kind,
      label: labels[kind],
      entries: groups.get(kind) ?? [],
    }));
}

export function presentChangelog(html: string): {
  intro: string;
  releases: ChangelogRelease[];
} {
  const releases: ChangelogRelease[] = [];
  const first = html.search(/<section\b/);
  const intro = first < 0 ? html : html.slice(0, first);
  for (const match of html.matchAll(/<section\b([^>]*)>([\s\S]*?)<\/section>/g)) {
    const attributes = match[1] ?? "";
    let body = match[2] ?? "";
    const id = /aria-labelledby="([^"]+)"/.exec(attributes)?.[1] ?? "";
    const status = /data-release-status="([^"]+)"/.exec(attributes)?.[1];
    const heading = /^\s*<h2\b[\s\S]*?<\/h2>/.exec(body)?.[0] ?? "";
    body = body.slice(heading.length);
    const links = /^\s*<div class="changelog-release-links">[\s\S]*?<\/div>/.exec(body)?.[0] ?? "";
    body = body.slice(links.length);

    const list = /<ul>([\s\S]*?)<\/ul>/.exec(body);
    const groups = list && !/<h[3-6]\b/.test(body) ? groupEntries(list[1] ?? "") : undefined;
    releases.push({
      id,
      status,
      heading: heading.trim(),
      links: links.trim(),
      before: groups && list ? body.slice(0, list.index) : body,
      groups,
      after: groups && list ? body.slice(list.index + list[0].length) : "",
    });
  }
  return { intro, releases };
}

export function releaseStatusLabel(status: string | undefined): string | undefined {
  if (!status) return undefined;
  if (status === "unreleased") return "In progress";
  return status.charAt(0).toUpperCase() + status.slice(1);
}
