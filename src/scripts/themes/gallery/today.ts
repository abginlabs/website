// Every day belongs to one theme. It changes at the visitor's own midnight.

/** Days that have an owner: the new year of Iran, and its longest night. Month and day. */
const owners: Record<string, string> = {
  "3-20": "sabzeh",
  "3-21": "sabzeh",
  "12-20": "yalda",
  "12-21": "yalda",
};
export function ownerOf(day: Date, names: readonly string[]): string | undefined {
  const own = owners[`${day.getMonth() + 1}-${day.getDate()}`];
  if (own && names.includes(own)) return own;
  const count = Math.round(Date.UTC(day.getFullYear(), day.getMonth(), day.getDate()) / 86_400_000);
  // Seven places on each time, so that two days in a row look different.
  return names[(count * 7) % names.length];
}
