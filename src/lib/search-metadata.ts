export function searchMetadata(title: string, category: string, contextId?: string) {
  const kind = contextId ? "documentation" : "changelog";
  return {
    "data-pagefind-filter": contextId
      ? "kind[data-search-kind], context[data-search-context]"
      : "kind[data-search-kind]",
    "data-pagefind-meta":
      "title[data-search-title], category[data-search-category], kind[data-search-kind]",
    "data-search-title": title,
    "data-search-category": category,
    "data-search-kind": kind,
    "data-search-context": contextId,
  };
}
