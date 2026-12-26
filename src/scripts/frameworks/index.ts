import { createScope } from "@abgin/core/lifecycle";
import { start } from "@abgin/styles/engine";
import { autoInit } from "@abgin/ui/auto";
import { crystal } from "./crystal";
import { cut } from "./cut";
import { made } from "./made";
import { model } from "./model";
import { pane } from "./pane";
import { press } from "./press";
import { served } from "./served";
import { wire } from "./wire";

const parts = { crystal, made, cut, wire, press, served, pane, model };
for (const [name, begin] of Object.entries(parts)) {
  const section = document.querySelector<HTMLElement>(`[data-${name}]`);
  if (section) begin(section);
}
start();
void autoInit(createScope());
