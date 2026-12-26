import { find } from "../home/page";

/** The sentence that follows the four fields, as a template with v-model would write it. */
export function model(section: HTMLElement) {
  const field = (name: string) => find<HTMLInputElement>(section, `[data-${name}]`);
  const [nights, city, breakfast, room] = [
    field("nights"),
    field("city"),
    field("breakfast"),
    field("room"),
  ];

  function write() {
    const stay = {
      nights: nights.value === "1" ? "1 night" : `${nights.value} nights`,
      city: city.value.trim() || "a city you choose",
      breakfast: breakfast.checked ? "with breakfast" : "without breakfast",
      room: room.value,
    };
    for (const [name, words] of Object.entries(stay)) {
      const said = find(section, `[data-says="${name}"]`);
      if (said.textContent !== words) said.textContent = words;
    }
  }
  section.addEventListener("input", write);
  write();
}
