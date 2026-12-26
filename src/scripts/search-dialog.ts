import type { Scope } from "@abgin/core/lifecycle";
import { modal } from "@abgin/ui/modal";
import stylesheet from "../styles/documentation-search.css?url";
import {
  createSearchLoader,
  createSearchQueue,
  createSearchRequests,
  searchBatchSize,
  searchResultLimit,
  withinSearchTime,
  type PagefindMatch,
} from "./search-engine";
import { findPlaces, loadPlaces } from "./search-places";
import {
  excerptParts,
  normalizeSearchQuery,
  ownResult,
  pagefindQuery,
  searchFilters,
  toSearchResult,
  uniqueSearchResults,
  type SearchResult,
  type SearchRoutes,
  type SearchScope,
} from "./search-results";

type SearchState = "initial" | "loading" | "results" | "empty" | "failure";

interface SearchSession {
  request: number;
  query: string;
  scope: SearchScope;
  routes: SearchRoutes;
  matches: PagefindMatch[];
  offset: number;
  seen: Set<string>;
}

function renderResult(result: SearchResult) {
  const row = document.createElement("li");
  const link = document.createElement("a");
  link.className = "menu-item";
  link.href = result.href;
  const title = document.createElement("span");
  title.className = "search-result-title";
  title.textContent = result.title;
  link.append(title);

  const detail = [result.category, result.heading].filter(Boolean).join(" · ");
  if (detail) {
    const meta = document.createElement("span");
    meta.className = "search-result-meta";
    meta.textContent = detail;
    link.append(meta);
  }
  if (result.excerpt) {
    const excerpt = document.createElement("span");
    excerpt.className = "search-result-excerpt";
    for (const { marked, text } of excerptParts(result.excerpt)) {
      if (marked) {
        const mark = document.createElement("mark");
        mark.textContent = text;
        excerpt.append(mark);
      } else {
        excerpt.append(document.createTextNode(text));
      }
    }
    link.append(excerpt);
  }
  row.append(link);
  return row;
}

export async function mountSearchDialog(
  dialog: HTMLDialogElement,
  input: HTMLInputElement,
  parent: Scope,
) {
  const list = dialog.querySelector<HTMLUListElement>("[data-search-results]");
  const live = dialog.querySelector<HTMLElement>("[data-search-live]");
  const retry = dialog.querySelector<HTMLButtonElement>("[data-search-retry]");
  const more = dialog.querySelector<HTMLButtonElement>("[data-search-more]");
  const panels = dialog.querySelectorAll<HTMLElement>("[data-search-state]");
  const choices = dialog.querySelectorAll<HTMLInputElement>("[data-search-scope]");
  const context = dialog.dataset["searchContext"];
  const namespace = dialog.dataset["searchNamespace"];
  if (!list || !live || !retry || !more || !context || !namespace) {
    throw new Error("Search dialog is incomplete");
  }

  const styles = document.createElement("link");
  styles.rel = "stylesheet";
  styles.href = stylesheet;
  try {
    await parent.settle(
      () =>
        new Promise<void>((resolve, reject) => {
          styles.addEventListener("load", () => resolve(), { once: true });
          styles.addEventListener(
            "error",
            () => reject(new Error("Search styles are unavailable")),
            {
              once: true,
            },
          );
          document.head.append(styles);
        }),
    );
  } catch (error) {
    styles.remove();
    throw error;
  }
  const scope = parent.child();
  scope.onDispose(() => styles.remove());
  const development = dialog.hasAttribute("data-search-development");
  const loader = createSearchLoader(scope.signal);
  const places = loadPlaces(scope.signal);
  const requests = createSearchRequests();
  const enqueue = createSearchQueue();
  let state: SearchState = "initial";
  let timer: ReturnType<typeof setTimeout> | undefined;
  let session: SearchSession | undefined;
  let composing = false;
  let opener: HTMLElement | undefined;

  const show = (next: SearchState, message = "") => {
    state = next;
    dialog.dataset["searchStatus"] = next;
    for (const panel of panels) panel.hidden = panel.dataset["searchState"] !== next;
    list.hidden = list.childElementCount === 0;
    list.setAttribute("aria-busy", next === "loading" ? "true" : "false");
    more.hidden = !session || session.offset >= session.matches.length || list.hidden;
    more.setAttribute("aria-disabled", next === "loading" ? "true" : "false");
    if (live.textContent !== message) live.textContent = message;
  };

  const selectedScope = (): SearchScope =>
    [...choices].some((choice) => choice.value === "changelog" && choice.checked)
      ? { kind: "changelog" }
      : { kind: "documentation", context, namespace };

  function cancelPending() {
    clearTimeout(timer);
    session = undefined;
    return requests.next();
  }

  function current(request: number) {
    return !scope.disposed && dialog.open && requests.current(request);
  }

  const fail = (request: number) => {
    loader.reset();
    if (!current(request)) return;
    cancelPending();
    list.replaceChildren();
    show("failure", "Search is unavailable.");
  };

  const loadMore = async (active: SearchSession) => {
    if (!current(active.request)) return;
    const firstNewRow = list.childElementCount;
    show("loading", "Searching…");
    try {
      const batch = active.matches.slice(active.offset, active.offset + searchBatchSize);
      const documents = await withinSearchTime(Promise.all(batch.map((match) => match.data())));
      if (!current(active.request)) return;
      const results = documents.map((data) =>
        toSearchResult(data, active.query, active.routes, active.scope),
      );
      if (!active.offset) {
        const others =
          active.scope.kind === "documentation" ? findPlaces(active.query, await places) : [];
        if (!current(active.request)) return;
        results.unshift(ownResult(active.query, active.routes, active.scope), ...others);
      }
      active.offset += batch.length;
      for (const result of uniqueSearchResults(results, active.seen))
        list.append(renderResult(result));

      if (!list.childElementCount && active.offset < active.matches.length) {
        await loadMore(active);
        return;
      }
      const count = list.childElementCount;
      const focusMore = document.activeElement === more;
      if (count === 0) {
        show("empty", "No results found.");
      } else {
        const summary = count === 1 ? "1 result shown." : `${count} results shown.`;
        show("results", summary);
      }
      if (focusMore) {
        const links = list.querySelectorAll<HTMLAnchorElement>("a");
        (links[firstNewRow] ?? links[links.length - 1] ?? input).focus();
      }
    } catch {
      fail(active.request);
    }
  };

  async function search(request: number, query: string, version: SearchScope) {
    if (!current(request)) return;
    try {
      const { api, routes } = await loader.get();
      if (!current(request)) return;
      const found = await withinSearchTime(
        api.search(pagefindQuery(query), { filters: searchFilters(version) }),
      );
      if (!current(request)) return;
      session = {
        request,
        routes,
        query,
        scope: version,
        matches: found.results.slice(0, searchResultLimit),
        offset: 0,
        seen: new Set(),
      };
      await loadMore(session);
    } catch {
      fail(request);
    }
  }

  const schedule = (delay = 140) => {
    const request = cancelPending();
    if (list.contains(document.activeElement)) input.focus();
    list.replaceChildren();
    const query = normalizeSearchQuery(input.value);
    if (!query) {
      show("initial");
      return;
    }
    const version = selectedScope();
    show("loading", "Searching…");
    timer = setTimeout(() => void enqueue(() => search(request, query, version)), delay);
  };

  if (!modal.isMounted(document)) {
    modal.mount(document);
    scope.onDispose(() => modal.unmount(document));
  }
  scope.onDispose(() => {
    cancelPending();
    loader.reset();
  });

  scope.listen(input, "compositionstart", () => {
    composing = true;
    cancelPending();
    list.replaceChildren();
    show("initial");
  });
  scope.listen(input, "compositionend", () => {
    composing = false;
    schedule();
  });
  scope.listen(input, "input", (event) => {
    if (!composing && !(event as InputEvent).isComposing) schedule();
  });
  for (const choice of choices) scope.listen(choice, "change", () => schedule(0));
  scope.listen(retry, "click", () => {
    input.focus();
    schedule(0);
  });
  scope.listen(more, "click", () => {
    const active = session;
    if (active && state !== "loading") void enqueue(() => loadMore(active));
  });
  scope.listen(list, "click", (event) => {
    const mouse = event as MouseEvent;
    if (
      event.defaultPrevented ||
      mouse.button !== 0 ||
      mouse.metaKey ||
      mouse.ctrlKey ||
      mouse.shiftKey ||
      mouse.altKey
    ) {
      return;
    }
    if (event.target instanceof Element && event.target.closest("a")) dialog.close();
  });
  scope.listen(dialog, "keydown", (event) => {
    const key = event as KeyboardEvent;
    if (composing || key.isComposing || event.defaultPrevented) return;
    if (key.key === "Escape") {
      event.preventDefault();
      dialog.close();
      return;
    }
    if (key.metaKey || key.ctrlKey || key.altKey || key.shiftKey) return;
    const active = document.activeElement;
    if (active !== input && !list.contains(active)) return;
    const links = [...list.querySelectorAll<HTMLAnchorElement>("a")];
    if (!links.length) return;
    if (key.key === "Enter" && active === input) {
      event.preventDefault();
      links[0]!.click();
    } else if (key.key === "ArrowDown" || key.key === "ArrowUp") {
      event.preventDefault();
      const index = links.findIndex((link) => link === active);
      const next =
        key.key === "ArrowDown"
          ? links[index + 1]
          : links[index < 0 ? links.length - 1 : index - 1];
      (next ?? input).focus();
    }
  });
  scope.listen(dialog, "close", () => {
    if (dialog.open) return;
    cancelPending();
    if (opener?.isConnected && document.activeElement !== opener)
      opener.focus({ preventScroll: true });
    opener = undefined;
  });

  return {
    open(previous: HTMLElement) {
      cancelPending();
      opener = previous;
      composing = false;
      input.value = "";
      input.disabled = development;
      retry.hidden = development;
      for (const choice of choices) {
        choice.checked = choice.value === "documentation";
        choice.disabled = development;
      }
      list.replaceChildren();
      show(development ? "failure" : "initial");
      dialog.showModal();
      if (!development) input.focus({ preventScroll: true });
    },
  };
}
