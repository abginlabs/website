/** The five metals of a day. The names are the ones in tones.css. */
export const hourTone = (hour: number) =>
  hour < 5 || hour >= 21
    ? "night"
    : hour < 8
      ? "dawn"
      : hour < 16
        ? "day"
        : hour < 18
          ? "gold"
          : "dusk";

export const isDark = (tone: string) => tone === "dusk" || tone === "night";
