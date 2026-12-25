import catalog from "@abgin/css/themes.json";

/**
 * The theme Khazar is called Caspian now. The packages take the new name with their next release; until then the
 * page says Caspian, and the code it hands out says what the installed version understands.
 */
export const caspian: "caspian" | "khazar" = catalog.themes.some(({ name }) => name === "caspian")
  ? "caspian"
  : "khazar";
