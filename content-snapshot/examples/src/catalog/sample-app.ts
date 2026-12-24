// Fern, the sample app: a plant care app for phones, built only from Abgin components. The page holds every screen and
// sheet. This script keeps the plants, fills the screens with them, and switches the look and the language. Abgin's own
// behaviors (screens, sheets, swipes, pickers and the rest) mount themselves through @abgin/ui/auto.

import { createScope } from "@abgin/core/lifecycle";
import { autoInit } from "@abgin/ui/auto";
import { createToaster } from "@abgin/ui/toast";
import { drawIcons } from "./icons.ts";
import { PERSIAN } from "./sample-app-fa.ts";

type Light = "low" | "medium" | "bright";
type Language = "en" | "fa";

interface Plant {
  id: string;
  name: string;
  /** One of ROOMS, or a room someone typed. */
  room: string;
  /** Days between waterings. */
  every: number;
  /** The day it was last watered, as yyyy-mm-dd. */
  last: string;
  /** Not due before this day, after "Remind me tomorrow". */
  snoozed?: string;
  light: Light;
  remind: boolean;
  /** The time of the reminder, as hh:mm on a 24-hour clock. */
  time: string;
  /** The hue of its colors, from 0 to 360. */
  hue: number;
  /** The color of its avatar. */
  color: string;
  /** A small copy of its photo, as a data URL. */
  photo?: string;
}

interface Settings {
  design: string;
  theme: string;
  language: Language;
  reduceMotion: boolean;
}

const ROOMS: Readonly<Record<string, string>> = {
  living: "Living room",
  bedroom: "Bedroom",
  kitchen: "Kitchen",
  balcony: "Balcony",
};
const LIGHTS: Readonly<Record<Light, string>> = { low: "Shade", medium: "Some sun", bright: "Bright" };
const COLORS = ["success", "info", "accent", "warning", "primary", "secondary"];

const scope = createScope();
const doc = document;
const html = doc.documentElement;
const $ = <T extends HTMLElement = HTMLElement>(id: string): T => doc.getElementById(id) as T;

// Days. Fern thinks in whole days of the local calendar, written as yyyy-mm-dd.
const pad = (n: number): string => String(n).padStart(2, "0");
const isoOf = (date: Date): string =>
  `${String(date.getFullYear())}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
const dateOf = (iso: string): Date => {
  const [y = 1970, m = 1, d = 1] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
};
const addDays = (iso: string, days: number): string => {
  const date = dateOf(iso);
  date.setDate(date.getDate() + days);
  return isoOf(date);
};
const daysBetween = (from: string, to: string): number =>
  Math.round((dateOf(to).getTime() - dateOf(from).getTime()) / 86_400_000);
const today = (): string => isoOf(new Date());

const dueOf = (plant: Plant): string => {
  const due = addDays(plant.last, plant.every);
  return plant.snoozed && plant.snoozed > due ? plant.snoozed : due;
};
/** Days until the plant needs water: 0 today, less when it is late. */
const leftOf = (plant: Plant): number => daysBetween(today(), dueOf(plant));

// The sample plants, watered a few days ago so that some need water today.
function samples(): Plant[] {
  const rows: [string, string, string, number, number, Light, number, string][] = [
    ["monstera", "Monstera", "living", 7, 7, "medium", 150, "success"],
    ["pothos", "Golden pothos", "bedroom", 5, 6, "low", 100, "warning"],
    ["basil", "Basil", "kitchen", 2, 2, "bright", 135, "success"],
    ["fig", "Fiddle-leaf fig", "living", 7, 5, "bright", 170, "info"],
    ["lily", "Peace lily", "living", 5, 4, "low", 205, "info"],
    ["snake", "Snake plant", "bedroom", 14, 4, "low", 120, "accent"],
  ];
  return rows.map(([id, name, room, every, ago, light, hue, color]) => ({
    id,
    name,
    room,
    every,
    last: addDays(today(), -ago),
    light,
    remind: true,
    time: "08:00",
    hue,
    color,
  }));
}

// Plants and settings stay in the browser. Where it keeps nothing, such as in a private window, they last for the visit.
const store = {
  read<T>(key: string): T | null {
    try {
      const value = localStorage.getItem(key);
      return value ? (JSON.parse(value) as T) : null;
    } catch {
      return null;
    }
  },
  write(key: string, value: unknown): void {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Nothing to keep it in.
    }
  },
};
let plants: Plant[] = store.read<Plant[]>("fern-plants") ?? samples();
const settings: Settings = {
  design: "standard",
  theme: "auto",
  language: "en",
  reduceMotion: false,
  ...store.read<Partial<Settings>>("fern-settings"),
};
const save = (): void => {
  store.write("fern-plants", plants);
};
const find = (id: string | undefined): Plant | undefined => plants.find((plant) => plant.id === id);
let current: Plant | undefined = plants[0];

// Words. The page is written in English; in Persian each text is looked up in PERSIAN, and numbers and dates follow the
// language of the page.
let language: Language = "en";
const t = (text: string): string => (language === "fa" ? (PERSIAN[text] ?? text) : text);
const number = (n: number): string => new Intl.NumberFormat(language).format(n);
const fill = (text: string, values: { n?: number; name?: string }): string =>
  t(text)
    .replace("{n}", values.n === undefined ? "" : number(values.n))
    .replace("{name}", values.name ?? "");
const nameOf = (plant: Plant): string => t(plant.name);
const roomOf = (plant: Plant): string => (plant.room in ROOMS ? t(ROOMS[plant.room] ?? "") : plant.room);
const when = (left: number): string => {
  if (left < -1) return fill("{n} days late", { n: -left });
  if (left === -1) return t("A day late");
  if (left === 0) return t("Today");
  if (left === 1) return t("Tomorrow");
  return fill("In {n} days", { n: left });
};
const dateText = (iso: string, options: Intl.DateTimeFormatOptions): string =>
  new Intl.DateTimeFormat(language, options).format(dateOf(iso));
const timeText = (time: string): string => {
  const [h = 8, m = 0] = time.split(":").map(Number);
  return new Intl.DateTimeFormat(language, { hour: "numeric", minute: "2-digit" }).format(new Date(2026, 0, 1, h, m));
};

/** Text and labels as the page wrote them, so the page can go back to English. */
const ORIGINAL_TEXT = new WeakMap<Text, string>();
const ORIGINAL_LABELS = new WeakMap<Element, Map<string, string>>();
const LABELS = ["aria-label", "placeholder"];
/** Persian digits, one for one, so "05" stays two digits. */
const digits = (text: string): string =>
  language === "fa" ? text.replace(/\d/g, (digit) => "۰۱۲۳۴۵۶۷۸۹"[Number(digit)] ?? digit) : text;

/** Puts the texts and labels in `root` into the language of the page. */
function localize(root: Node): void {
  const walker = doc.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode() as Text | null; node; node = walker.nextNode() as Text | null) {
    const source = ORIGINAL_TEXT.get(node) ?? node.data;
    const key = source.trim();
    if (!key) continue;
    if (key in PERSIAN) {
      ORIGINAL_TEXT.set(node, source);
      node.data = source.replace(key, t(key));
    } else if (/^[\d:]+$/.test(key)) {
      ORIGINAL_TEXT.set(node, source);
      node.data = digits(source);
    }
  }
  const elements = root instanceof Element ? [root, ...root.querySelectorAll("*")] : [...doc.querySelectorAll("*")];
  for (const element of elements) {
    for (const name of LABELS) {
      const saved = ORIGINAL_LABELS.get(element);
      const source = saved?.get(name) ?? element.getAttribute(name);
      if (!source || !(source in PERSIAN)) continue;
      if (saved) saved.set(name, source);
      else ORIGINAL_LABELS.set(element, new Map([[name, source]]));
      element.setAttribute(name, t(source));
    }
  }
}

/** A row, card or other piece of the page from its template, in the language of the page. */
function piece(id: string): HTMLElement {
  const template = $<HTMLTemplateElement>(id);
  const element = template.content.firstElementChild!.cloneNode(true) as HTMLElement;
  localize(element);
  return element;
}

function paintAvatar(avatar: Element, plant: Plant): void {
  avatar.className = `avatar avatar-${plant.color}`;
  avatar.textContent = [...nameOf(plant)][0]?.toLocaleUpperCase(language) ?? "";
}

function paintColors(element: HTMLElement, plant: Plant): void {
  element.style.setProperty("--fern-hue", String(plant.hue));
  if (plant.photo) {
    element.dataset["photo"] = "";
    element.style.setProperty("--fern-photo", `url("${plant.photo}")`);
  } else {
    delete element.dataset["photo"];
    element.style.removeProperty("--fern-photo");
  }
}

// Today: the plants that need water now, and the ones that will soon.
function renderToday(): void {
  const sorted = [...plants].sort((a, b) => leftOf(a) - leftOf(b));
  const due = sorted.filter((plant) => leftOf(plant) <= 0);
  const soon = sorted.filter((plant) => leftOf(plant) > 0).slice(0, 5);

  $("today-date").textContent = new Intl.DateTimeFormat(language, {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(new Date());
  $("due-count").textContent = number(due.length);
  $("due-text").textContent = t(due.length === 1 ? "plant to water today" : "plants to water today");
  const badge = $("today-badge");
  badge.textContent = number(due.length);
  badge.hidden = due.length === 0;
  $("due").hidden = due.length === 0;
  $("all-watered").hidden = due.length > 0;

  $("due-list").replaceChildren(
    ...due.map((plant) => {
      const row = piece("due-row");
      const left = leftOf(plant);
      row.dataset["plant"] = plant.id;
      row.querySelector<HTMLElement>(".list-item")!.dataset["plant"] = plant.id;
      paintAvatar(row.querySelector(".avatar")!, plant);
      if (left === 0) row.querySelector(".indicator-item")?.remove();
      row.querySelector(".list-title")!.textContent = nameOf(plant);
      row.querySelector(".list-subtitle")!.textContent = `${roomOf(plant)} · ${when(left)}`;
      return row;
    }),
  );
  $("soon-list").replaceChildren(
    ...soon.map((plant) => {
      const row = piece("soon-row");
      row.querySelector<HTMLElement>(".list-item")!.dataset["plant"] = plant.id;
      paintAvatar(row.querySelector(".avatar")!, plant);
      row.querySelector(".list-title")!.textContent = nameOf(plant);
      row.querySelector(".list-trailing")!.textContent = when(leftOf(plant));
      return row;
    }),
  );
}

// Plants: every plant as a card, filtered by room and by what you search for. The first time the screen opens it shows
// placeholders for a moment, where a real app would wait for its data.
let loaded = false;
function renderPlants(): void {
  const grid = $("plant-grid");
  if (!loaded) {
    grid.setAttribute("aria-busy", "true");
    grid.replaceChildren(
      ...Array.from({ length: 4 }, () => {
        const skeleton = doc.createElement("div");
        skeleton.className = "skeleton fern-skeleton";
        skeleton.setAttribute("aria-hidden", "true");
        return skeleton;
      }),
    );
    $("no-plants").hidden = true;
    return;
  }
  grid.removeAttribute("aria-busy");
  const form = $<HTMLFormElement>("plant-search");
  const query = String(new FormData(form).get("q") ?? "").trim();
  const room = $<HTMLFieldSetElement>("room-filter").querySelector<HTMLInputElement>(":checked")?.value ?? "all";
  const words = query.toLocaleLowerCase(language);
  const shown = plants.filter(
    (plant) =>
      (room === "all" || plant.room === room) &&
      (!words ||
        nameOf(plant).toLocaleLowerCase(language).includes(words) ||
        plant.name.toLocaleLowerCase().includes(words)),
  );
  grid.replaceChildren(
    ...shown.map((plant) => {
      const item = piece("plant-card");
      const card = item.querySelector<HTMLElement>(".fern-card")!;
      card.dataset["plant"] = plant.id;
      paintColors(card, plant);
      card.querySelector(".card-title")!.textContent = nameOf(plant);
      card.querySelector(".fern-card-room")!.textContent = roomOf(plant);
      card.querySelector(".badge")!.textContent = when(leftOf(plant));
      return item;
    }),
  );
  $("no-plants").hidden = shown.length > 0;
  $("no-plants-title").textContent = query
    ? fill("No results for “{name}”", { name: query })
    : t(room === "all" ? "No plants yet" : "No plants here yet");
  $("no-plants-text").textContent = t(
    query ? "Check the spelling or try another name." : "Add one and Fern keeps track of its water.",
  );
}

// A plant: the screen that the cards and rows open, filled with whichever plant they name.
function renderPlant(): void {
  const plant = current;
  if (!plant) return;
  const name = nameOf(plant);
  const left = leftOf(plant);
  $("plant-title").textContent = name;
  $("plant-heading").textContent = name;
  $("plant-actions-title").textContent = name;
  $("plant-room").textContent = roomOf(plant);
  paintColors($("plant-hero"), plant);
  // The big glass text is the number of days, or "Today" on the day it needs water.
  const days = $("plant-days");
  days.textContent = left === 0 ? t("Today") : number(Math.abs(left));
  days.classList.toggle("display-text-xl", left !== 0);
  days.classList.toggle("display-text-lg", left === 0);
  $("plant-days-text").textContent = t(
    left > 1
      ? "days until it needs water"
      : left === 1
        ? "day until it needs water"
        : left === 0
          ? "it needs water"
          : left === -1
            ? "day late"
            : "days late",
  );
  const every = $<HTMLInputElement>("every");
  if (every.valueAsNumber !== plant.every) every.value = String(plant.every);
  $("last-text").textContent = dateText(plant.last, { day: "numeric", month: "long" });
  const light = $("light").querySelector<HTMLInputElement>(`input[value="${plant.light}"]`);
  if (light) light.checked = true;
  $<HTMLInputElement>("remind").checked = plant.remind;
  $<HTMLButtonElement>("time-row").disabled = !plant.remind;
  $("time-text").textContent = timeText(plant.time);

  // The sheets open on the plant's own values.
  const date = $<HTMLInputElement>("when");
  date.max = today();
  if (date.value !== plant.last) {
    date.value = plant.last;
    date.dispatchEvent(new Event("change"));
  }
  const [hour = 8, minute = 0] = plant.time.split(":").map(Number);
  const picker = $("time-picker");
  const check = (name: string, value: string): void => {
    const radio = picker.querySelector<HTMLInputElement>(`input[name="${name}"][value="${value}"]`);
    if (radio) radio.checked = true;
  };
  check("hour", String(hour % 12 || 12));
  check("minute", String(minute - (minute % 5)));
  check("half", hour < 12 ? "am" : "pm");
}

function renderRooms(): void {
  $("rooms").replaceChildren(
    ...Object.values(ROOMS).map((room) => {
      const option = doc.createElement("option");
      option.value = t(room);
      return option;
    }),
  );
}

function render(): void {
  renderToday();
  renderPlants();
  renderPlant();
}

// What you can do to a plant, from a swipe, its menu, its screen or the sheet of actions.
// Messages rise from the bottom, above the tab bar, where they cover no back button.
const toaster = createToaster(scope, { placement: "block-end center", max: 2 });
const toast = (message: string, undo?: () => void): void => {
  toaster.show({
    message,
    dismissLabel: t("Dismiss"),
    ...(undo ? { action: { label: t("Undo"), onClick: undo }, duration: 6000 } : {}),
  });
};
const change = (plant: Plant, update: (plant: Plant) => void, message?: string): void => {
  const before = { ...plant };
  update(plant);
  save();
  render();
  if (message)
    toast(message, () => {
      Object.assign(plant, before);
      if (!before.snoozed) delete plant.snoozed;
      save();
      render();
    });
};
const water = (plant: Plant): void => {
  change(
    plant,
    (p) => {
      p.last = today();
      delete p.snoozed;
    },
    fill("{name} is watered.", { name: nameOf(plant) }),
  );
};
const snooze = (plant: Plant): void => {
  change(
    plant,
    (p) => {
      p.snoozed = addDays(today(), 1);
    },
    fill("Fern reminds you about {name} tomorrow.", { name: nameOf(plant) }),
  );
};
let doomed: Plant | undefined;
const askToDelete = (plant: Plant): void => {
  doomed = plant;
  $("delete-title").textContent = fill("Delete {name}?", { name: nameOf(plant) });
  const alert = $<HTMLDialogElement>("delete-plant");
  if (!alert.open) alert.showModal();
};
const copyCard = async (plant: Plant): Promise<void> => {
  const card = [
    nameOf(plant),
    fill("Water every {n} days", { n: plant.every }),
    `${t("Sunlight")}: ${t(LIGHTS[plant.light])}`,
  ].join("\n");
  try {
    await navigator.clipboard.writeText(card);
    toast(t("The care card is copied."));
  } catch {
    toast(t("This browser did not allow copying."));
  }
};
const act = (action: string, plant: Plant | undefined): void => {
  if (!plant) return;
  if (action === "water") water(plant);
  else if (action === "snooze") snooze(plant);
  else if (action === "delete") askToDelete(plant);
  else if (action === "copy") void copyCard(plant);
};
const plantOf = (element: Element | null): Plant | undefined =>
  find(element?.closest<HTMLElement>("[data-plant]")?.dataset["plant"]);

// A swipe action. The row goes away, so focus moves on to the row that takes its place.
scope.listen($("due-list"), "click", (event) => {
  const button = (event.target as Element).closest<HTMLButtonElement>("button[value]");
  if (!button) return;
  const rows = [...$("due-list").children];
  const index = rows.findIndex((row) => row.contains(button));
  act(button.value, plantOf(button));
  const next = $("due-list").querySelectorAll<HTMLElement>(".list-item")[index] ?? $("due-list").lastElementChild;
  const target = next?.matches(".list-item") ? next : next?.querySelector<HTMLElement>(".list-item");
  if (target) target.focus();
  else $("all-watered").querySelector<HTMLElement>(".empty-state-title")?.focus();
});
$("all-watered").querySelector(".empty-state-title")?.setAttribute("tabindex", "-1");

// The context menu acts on the row or card it was opened from: the last one pressed, right-clicked or focused.
let menuSource: Element | null = null;
for (const type of ["pointerdown", "contextmenu", "keydown"])
  scope.listen(
    doc,
    type,
    (event) => {
      const item = (event.target as Element | null)?.closest?.("[data-context-menu]");
      if (item) menuSource = item;
    },
    true,
  );
// The action runs once the menu has closed, so an alert it opens keeps the focus.
let menuAction = "";
scope.listen($("plant-menu"), "click", (event) => {
  menuAction = (event.target as Element).closest<HTMLButtonElement>("button[value]")?.value ?? "";
});
scope.listen($("plant-menu"), "toggle", (event) => {
  if ((event as ToggleEvent).newState !== "closed" || !menuAction) return;
  const action = menuAction;
  menuAction = "";
  act(action, plantOf(menuSource));
});

scope.listen($("water-now"), "click", () => {
  if (current) water(current);
});
for (const button of doc.querySelectorAll<HTMLElement>('[commandfor="delete-plant"]'))
  scope.listen(button, "click", () => {
    if (current) askToDelete(current);
  });
// The sheet of actions acts once it has closed, for the same reason. Its return value is the button you pressed.
const actions = $<HTMLDialogElement>("plant-actions");
scope.listen(actions, "close", () => {
  const action = actions.returnValue;
  actions.returnValue = "";
  act(action, current);
});
scope.listen($("delete-form"), "submit", (event) => {
  const plant = doomed;
  doomed = undefined;
  if (((event as SubmitEvent).submitter as HTMLButtonElement | null)?.value !== "delete" || !plant) return;
  const index = plants.indexOf(plant);
  plants = plants.filter((p) => p !== plant);
  save();
  // Its screen has nothing left to show: go back to the one that opened it.
  if (plant === current && !$("plant").hidden) $("plant-back").click();
  render();
  toast(fill("{name} is deleted.", { name: nameOf(plant) }), () => {
    plants.splice(index, 0, plant);
    save();
    render();
  });
});

// The plant's own settings change as you touch them.
const every = $<HTMLInputElement>("every");
scope.listen(every, "change", () => {
  const days = Math.min(30, Math.max(1, Math.round(every.valueAsNumber || 1)));
  if (current && days !== current.every)
    change(current, (p) => {
      p.every = days;
    });
});
scope.listen($("light"), "change", (event) => {
  const value = (event.target as HTMLInputElement).value as Light;
  if (current)
    change(current, (p) => {
      p.light = value;
    });
});
scope.listen($("remind"), "change", () => {
  const on = $<HTMLInputElement>("remind").checked;
  if (current)
    change(current, (p) => {
      p.remind = on;
    });
});
scope.listen($("when-form"), "submit", () => {
  const value = $<HTMLInputElement>("when").value;
  if (current && value && value <= today())
    change(current, (p) => {
      p.last = value;
      delete p.snoozed;
    });
});
scope.listen($("time-form"), "submit", () => {
  const data = new FormData($<HTMLFormElement>("time-form"));
  const hour = Number(data.get("hour") ?? 8) % 12;
  const minute = Number(data.get("minute") ?? 0);
  const time = `${pad(data.get("half") === "pm" ? hour + 12 : hour)}:${pad(minute)}`;
  if (current)
    change(current, (p) => {
      p.time = time;
    });
});
// Cancel leaves the plant as it was, and the sheet shows its values again next time.
for (const id of ["when-sheet", "time-sheet"]) scope.listen($(id), "close", renderPlant);

// A new plant, from the sheet. A photo is made small enough to keep.
async function shrink(file: File | null): Promise<string | undefined> {
  if (!file?.size || !file.type.startsWith("image/")) return undefined;
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, 480 / Math.max(bitmap.width, bitmap.height));
    const canvas = doc.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    return canvas.toDataURL("image/jpeg", 0.8);
  } catch {
    return undefined;
  }
}
const roomFrom = (text: string): string => {
  const typed = text.trim().toLocaleLowerCase();
  const known = Object.entries(ROOMS).find(
    ([, name]) => name.toLocaleLowerCase() === typed || (PERSIAN[name] ?? "").toLocaleLowerCase() === typed,
  );
  return known?.[0] ?? text.trim();
};
const addForm = $<HTMLFormElement>("add-form");
scope.listen(addForm, "submit", () => {
  const data = new FormData(addForm);
  const name = String(data.get("name") ?? "").trim();
  if (!name) return;
  const photo = data.get("photo");
  const plant: Plant = {
    id: `plant-${String(Date.now())}`,
    name,
    room: roomFrom(String(data.get("room") ?? "")),
    every: Math.min(30, Math.max(1, Number(data.get("every")) || 7)),
    last: today(),
    light: (data.get("light") as Light | null) ?? "medium",
    remind: data.get("remind") === "on",
    time: "08:00",
    hue: 95 + Math.round(Math.random() * 120),
    color: COLORS[plants.length % COLORS.length] ?? "success",
  };
  addForm.reset();
  plants.push(plant);
  save();
  render();
  toast(fill("{name} is added.", { name }));
  void shrink(photo instanceof File ? photo : null).then((small) => {
    if (!small) return;
    plant.photo = small;
    save();
    render();
  });
});

// Search and room filter.
const search = $<HTMLFormElement>("plant-search");
scope.listen(search, "input", renderPlants);
scope.listen(search, "submit", (event) => {
  event.preventDefault();
});
scope.listen(search, "reset", () => {
  setTimeout(renderPlants);
});
scope.listen($("room-filter"), "change", renderPlants);

// Moving between screens: the plant screen shows the plant you tapped, its back button goes where you came from, and the
// tab bar shows the tab you are in.
const TABS: Readonly<Record<string, string>> = {
  today: "#today",
  plants: "#plants",
  settings: "#settings",
  household: "#settings",
};
const BACK: Readonly<Record<string, string>> = { today: "Today", plants: "Plants" };
let tab = "#today";
const showTab = (screen: string): void => {
  tab = TABS[screen] ?? tab;
  for (const item of doc.querySelectorAll(".tabbar-item")) {
    if (item.getAttribute("href") === tab) item.setAttribute("aria-current", "page");
    else item.removeAttribute("aria-current");
  }
};
scope.listen(doc, "abgin:screen", (event) => {
  const screen = event.target as HTMLElement;
  const { opener } = (event as CustomEvent<{ opener: HTMLElement | null }>).detail;
  if (screen.id === "plant" && opener) {
    current = plantOf(opener) ?? current;
    const from = opener.closest<HTMLElement>(".screen")?.id ?? "";
    const back = $<HTMLAnchorElement>("plant-back");
    if (from in BACK) {
      back.setAttribute("href", `#${from}`);
      back.setAttribute("aria-label", t(BACK[from] ?? ""));
      ORIGINAL_LABELS.set(back, new Map([["aria-label", BACK[from] ?? ""]]));
    }
    renderPlant();
  }
  if (screen.id === "plants" && !loaded) startLoading();
  showTab(screen.id);
});
function startLoading(): void {
  if (loaded) return;
  setTimeout(() => {
    loaded = true;
    renderPlants();
  }, 700);
}

// The look, the theme, the language and the motion, from Settings.
function applySettings(): void {
  html.dataset["style"] = settings.design;
  html.dataset["theme"] = settings.theme;
  if (settings.reduceMotion) html.dataset["motion"] = "reduced";
  else delete html.dataset["motion"];
  if (settings.language !== language || html.lang !== settings.language) {
    language = settings.language;
    html.lang = language;
    html.dir = language === "fa" ? "rtl" : "ltr";
    localize(doc.body);
    doc.title = t("Fern, a plant care app built with Abgin");
    renderRooms();
    render();
    // The calendar draws its month again in the new language when its input changes.
    $("when").dispatchEvent(new Event("change"));
  }
  store.write("fern-settings", settings);
}
const choose = (name: string, value: string): void => {
  const radio = doc.querySelector<HTMLInputElement>(`input[name="${name}"][value="${value}"]`);
  if (radio) radio.checked = true;
};
choose("design", settings.design);
choose("theme", settings.theme);
choose("language", settings.language);
$<HTMLInputElement>("reduce-motion").checked = settings.reduceMotion;
scope.listen($("settings"), "change", (event) => {
  const input = event.target as HTMLInputElement;
  if (input.name === "design") settings.design = input.value;
  else if (input.name === "theme") settings.theme = input.value;
  else if (input.name === "language") settings.language = input.value === "fa" ? "fa" : "en";
  else if (input.id === "reduce-motion") settings.reduceMotion = input.checked;
  applySettings();
});
scope.listen($("reset-form"), "submit", (event) => {
  if (((event as SubmitEvent).submitter as HTMLButtonElement | null)?.value !== "reset") return;
  plants = samples();
  current = plants[0];
  save();
  render();
  toast(t("The sample plants are back."));
});

// Start: icons, the first look, the screens' content, and then Abgin's behaviors.
drawIcons();
html.lang = "en";
applySettings();
renderRooms();
render();
const start = decodeURIComponent(location.hash.slice(1));
showTab(start || "today");
if (start === "plants") startLoading();
else setTimeout(startLoading, 1500);
// Ready once Abgin's behaviors are mounted; tests and screenshots wait for it.
void autoInit(scope, doc).ready.then(() => {
  html.dataset["ready"] = "";
});

window.addEventListener(
  "pagehide",
  (event) => {
    if (!event.persisted) scope.dispose();
  },
  { signal: scope.signal },
);
