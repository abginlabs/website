import { createScope } from "@abgin/core/lifecycle";
import { appbar } from "@abgin/ui/appbar";
import { refresh, startRefresh, type RefreshDetail } from "@abgin/ui/refresh";
import { screen, type ScreenDetail } from "@abgin/ui/screen";
import { drawIcons } from "./icons.ts";

drawIcons();

const scope = createScope();
const $ = <T extends HTMLElement>(id: string): T => document.getElementById(id) as T;

for (const bar of document.querySelectorAll<HTMLElement>(".appbar")) {
  appbar.mount(bar);
  scope.onDispose(() => appbar.unmount(bar));
}
screen.mount(document);
scope.onDispose(() => screen.unmount(document));

// One trip screen shows whichever trip you tapped, filled as it opens.
const TRIPS: Record<string, { name: string; text: string; days: readonly string[] }> = {
  lisbon: {
    name: "Lisbon",
    text: "Tiled streets, custard tarts, and the yellow tram up the hill.",
    days: ["Breakfast by the river, then the castle before the crowds.", "Belém and the long walk back.", "Sintra."],
  },
  kyoto: {
    name: "Kyoto",
    text: "Temples at dawn, tofu for lunch, and lanterns along the river at night.",
    days: ["The thousand gates of Fushimi Inari.", "Arashiyama and its bamboo.", "Nishiki market."],
  },
  iceland: {
    name: "Iceland",
    text: "The ring road, black beaches, and, with some luck, the northern lights.",
    days: ["The Golden Circle.", "Waterfalls along the south coast.", "The glacier lagoon."],
  },
};
let trip = "lisbon";
const fill = (id: string, handler: (opener: HTMLElement) => void): void => {
  scope.listen($(id), "abgin:screen", (event) => {
    const { opener } = (event as CustomEvent<ScreenDetail>).detail;
    if (opener) handler(opener);
  });
};
fill("trip", (opener) => {
  trip = opener.dataset["trip"] ?? trip;
  const data = TRIPS[trip];
  if (!data) return;
  $("trip").dataset["trip"] = trip;
  $("trip-title").textContent = data.name;
  $("trip-heading").textContent = data.name;
  $("trip-text").textContent = data.text;
});
fill("day", (opener) => {
  const day = Number(opener.dataset["day"] ?? 1);
  $("day-title").textContent = `Day ${String(day)}`;
  $("day-text").textContent = TRIPS[trip]?.days[day - 1] ?? "";
});
fill("place", (opener) => {
  $("place-title").textContent = opener.dataset["place"] ?? "Place";
});

// Pull the Trips screen down, or press Check now, to look for new trips. This example has none to find.
const trips = $("refresh");
refresh.mount(trips);
scope.onDispose(() => refresh.unmount(trips));
scope.listen(trips, "abgin:refresh", (event) => {
  $("refresh-status").textContent = "Checking for new trips…";
  const check = new Promise((resolve) => setTimeout(resolve, 1200));
  (event as CustomEvent<RefreshDetail>).detail.waitUntil(
    check.then(() => {
      $("refresh-status").textContent = "Updated just now. No new trips.";
    }),
  );
});
scope.listen($("refresh-now"), "click", () => {
  startRefresh(trips);
});

// The tab bar shows which tab you are in.
scope.listen(document, "abgin:screen", (event) => {
  const tab = (event.target as HTMLElement).id === "settings" ? "#settings" : "#trips";
  for (const item of document.querySelectorAll(".tabbar-item")) {
    if (item.getAttribute("href") === tab) item.setAttribute("aria-current", "page");
    else item.removeAttribute("aria-current");
  }
});

const choose = (attribute: string, apply: (value: string) => void): void => {
  for (const choice of document.querySelectorAll<HTMLButtonElement>(`[${attribute}]`)) {
    scope.listen(choice, "click", () => {
      apply(choice.getAttribute(attribute) ?? "");
      for (const other of document.querySelectorAll(`[${attribute}]`))
        other.setAttribute("aria-pressed", String(other === choice));
    });
  }
};
choose("data-style-choice", (value) => {
  document.documentElement.dataset["style"] = value;
});
choose("data-direction-choice", (value) => {
  document.documentElement.dir = value;
});
choose("data-motion-choice", (value) => {
  if (value === "reduced") document.documentElement.dataset["motion"] = "reduced";
  else delete document.documentElement.dataset["motion"];
});

window.addEventListener(
  "pagehide",
  (event) => {
    if (!event.persisted) scope.dispose();
  },
  { signal: scope.signal },
);
