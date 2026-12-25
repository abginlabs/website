/**
 * The stylesheets of the monitor's style, each fetched once. Standard and Skeuo are part of the page. Only the files of
 * the chosen style count: some of their rules, like how Glass mixes quiet text, are for a whole page.
 */
export function styleLoader(files: Readonly<Record<string, string | readonly string[]>>) {
  const loading = new Map<string, Promise<void>>();
  const sheets = new Map<CSSStyleSheet, string>();
  let chosen = "";

  const fetchFile = (style: string, href: string) =>
    new Promise<void>((resolve, reject) => {
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = href;
      link.onload = () => {
        if (link.sheet) {
          link.sheet.disabled = true;
          sheets.set(link.sheet, style);
        }
        resolve();
      };
      link.onerror = () => {
        link.remove();
        reject(new Error(`The stylesheet ${href} could not be loaded.`));
      };
      document.head.append(link);
    });

  function load(style: string) {
    let work = loading.get(style);
    if (!work) {
      const all = [files[style] ?? []].flat().map((href) => fetchFile(style, href));
      work = Promise.all(all).then(() => undefined);
      loading.set(style, work);
      // After a lost connection, the next press tries again.
      work.catch(() => loading.delete(style));
    }
    return work;
  }

  return {
    load,
    /** Puts a style on. The answer is false when another one was chosen in the meantime. */
    async wear(style: string) {
      chosen = style;
      await load(style);
      if (chosen !== style) return false;
      for (const [sheet, owner] of sheets) sheet.disabled = owner !== style;
      return true;
    },
  };
}
