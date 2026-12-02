export type WebsiteAppearance = "standard" | "glass" | "optical";
export type WebsiteTheme = "auto" | "light" | "dark";
export type WebsitePreferences = { appearance: WebsiteAppearance; theme: WebsiteTheme };

export const preferenceKey = "abgin.website.preferences";

export function readAppearance(value: unknown): WebsiteAppearance {
  return value === "standard" || value === "optical" ? value : "glass";
}

export function readTheme(value: unknown): WebsiteTheme {
  return value === "light" || value === "dark" ? value : "auto";
}

export function storedPreferences(): WebsitePreferences | undefined {
  try {
    const saved = JSON.parse(localStorage.getItem(preferenceKey) || "null") as {
      appearance?: unknown;
      theme?: unknown;
    } | null;
    return { appearance: readAppearance(saved?.appearance), theme: readTheme(saved?.theme) };
  } catch {
    return undefined;
  }
}

export function savePreferences(value: WebsitePreferences) {
  try {
    localStorage.setItem(preferenceKey, JSON.stringify(value));
  } catch {
    // Keep the current page controls usable when storage is blocked.
  }
}
