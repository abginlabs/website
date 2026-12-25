import { start } from "@abgin/styles/engine";
import { createScope } from "@abgin/core/lifecycle";
import { autoInit } from "@abgin/ui/auto";
import { chooser } from "./chooser";
import { pieces } from "./pieces";
import { flip } from "./switch";

const find = (name: string) => document.querySelector<HTMLElement>(`[data-${name}]`);
const first = find("switch");
if (first) flip(first, find("top"));
const plans = find("chooser");
if (plans) chooser(plans);
pieces(document);
start();
void autoInit(createScope());
