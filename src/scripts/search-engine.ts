import { readSearchRoutes, type PagefindDocument, type SearchRoutes } from "./search-results";

export interface PagefindMatch {
  data(): Promise<PagefindDocument>;
}

interface PagefindModule {
  options(options: { excerptLength: number; excerptEllipsis: string }): Promise<void>;
  init(): Promise<void>;
  destroy(): Promise<void>;
  search(
    query: string,
    options: { filters: Record<string, string> },
  ): Promise<{
    results: PagefindMatch[];
  }>;
}

interface SearchEngine {
  api: PagefindModule;
  routes: SearchRoutes;
}

export function createSearchRequests() {
  let generation = 0;
  return {
    next: () => ++generation,
    current: (requested: number) => requested === generation,
  };
}

// Pagefind can reuse and mutate cached fragment objects as each query computes its excerpts.
export function createSearchQueue() {
  let pending = Promise.resolve();
  return <T>(work: () => Promise<T>) => {
    const running = pending.then(work);
    pending = running.then(
      () => undefined,
      () => undefined,
    );
    return running;
  };
}

export const searchBatchSize = 7;
export const searchResultLimit = 21;

export async function withinSearchTime<T>(work: Promise<T>, delay = 12000) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error("Search timed out")), delay);
  });
  try {
    return await Promise.race([work, timeout]);
  } finally {
    clearTimeout(timer);
  }
}

export function createSearchLoader(signal: AbortSignal) {
  let engine: Promise<SearchEngine> | undefined;
  let imports = 0;
  let loadingController: AbortController | undefined;

  async function load(attemptSignal: AbortSignal): Promise<SearchEngine> {
    const response = await fetch("/pagefind/routes.json", {
      redirect: "error",
      signal: attemptSignal,
    });
    if (!response.ok) throw new Error("Search routes are unavailable");
    const routes = readSearchRoutes(await response.json());
    attemptSignal.throwIfAborted();
    const attempt = imports++;
    // A failed browser module import can remain cached at its URL for the life of the page.
    const path = `/pagefind/pagefind.js${attempt ? `?retry=${attempt}` : ""}`;
    const api = (await import(/* @vite-ignore */ path)) as PagefindModule;
    try {
      attemptSignal.throwIfAborted();
      await api.options({ excerptLength: 25, excerptEllipsis: "…" });
      await api.init();
      attemptSignal.throwIfAborted();
      return { api, routes };
    } catch (error) {
      void api.destroy().catch(() => undefined);
      throw error;
    }
  }

  function reset() {
    const previous = engine;
    engine = undefined;
    loadingController?.abort();
    loadingController = undefined;
    void previous?.then(({ api }) => api.destroy()).catch(() => undefined);
  }

  return {
    get() {
      if (!engine) {
        const controller = new AbortController();
        loadingController = controller;
        const attemptSignal = AbortSignal.any([signal, controller.signal]);
        const loading = withinSearchTime(load(attemptSignal))
          .catch((error: unknown) => {
            controller.abort();
            if (engine === loading) engine = undefined;
            throw error;
          })
          .finally(() => {
            if (loadingController === controller) loadingController = undefined;
          });
        engine = loading;
      }
      return engine;
    },
    reset,
  };
}
