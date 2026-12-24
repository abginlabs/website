// Cove, the landing page starter: a product page for a made-up notes app. The page is plain Abgin markup and works
// without this script. The script switches the prices between monthly and yearly, answers the sign-up form, and
// switches the look and the theme. Replace the words, the prices and the form's answer with your own.

import { createScope } from "@abgin/core/lifecycle";
import { autoInit } from "@abgin/ui/auto";
import { createToaster } from "@abgin/ui/toast";
import { drawIcons } from "./icons.ts";

const scope = createScope();
const doc = document;
const html = doc.documentElement;
const $ = <T extends HTMLElement = HTMLElement>(id: string): T => doc.getElementById(id) as T;

// Monthly or yearly prices. A yearly price is shown per month, billed once a year.
scope.listen($("billing"), "change", (event) => {
  const yearly = (event.target as HTMLInputElement).value === "yearly";
  for (const price of doc.querySelectorAll<HTMLElement>("[data-monthly]"))
    price.textContent = `$${yearly ? price.dataset["yearly"] : price.dataset["monthly"]}`;
  for (const per of doc.querySelectorAll<HTMLElement>("[data-per]"))
    per.textContent = yearly ? "Per person, each month, billed yearly" : "Per person, each month";
});

// The sign-up form. A real page sends the address to your server here.
const toaster = createToaster(scope, { placement: "block-end center", max: 2 });
const signup = $<HTMLFormElement>("signup");
scope.listen(signup, "submit", (event) => {
  event.preventDefault();
  const email = String(new FormData(signup).get("email"));
  toaster.show({ message: `Check your inbox. We sent a link to ${email}.`, color: "success" });
  signup.reset();
});

// The menu on a phone closes when you pick a link.
const links = $("site-links");
scope.listen(links, "click", (event) => {
  if ((event.target as Element).closest("a") && links.matches(":popover-open")) links.hidePopover();
});

// The look and the theme. Dark mode starts from the system setting.
scope.listen($("look"), "change", (event) => {
  html.dataset["style"] = (event.target as HTMLInputElement).value;
});
const dark = $("dark");
const system = matchMedia("(prefers-color-scheme: dark)");
const showTheme = (): void => {
  const on = html.dataset["theme"] === "dark" || (html.dataset["theme"] === "auto" && system.matches);
  dark.setAttribute("aria-pressed", String(on));
};
scope.listen(dark, "click", () => {
  html.dataset["theme"] = dark.getAttribute("aria-pressed") === "true" ? "light" : "dark";
  showTheme();
});
scope.listen(system, "change", showTheme);

drawIcons();
showTheme();
void autoInit(scope).ready.then(() => {
  html.dataset["ready"] = "";
});

window.addEventListener(
  "pagehide",
  (event) => {
    if (!event.persisted) scope.dispose();
  },
  { signal: scope.signal },
);
