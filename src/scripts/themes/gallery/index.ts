import { createScope } from "@abgin/core/lifecycle";
import { autoInit } from "@abgin/ui/auto";
import { finder } from "./finder";
import { rooms } from "./rooms";
import { stage } from "./stage";

const find = (name: string) => document.querySelector<HTMLElement>(`[data-${name}]`);
const first = find("stage");
if (first) stage(first, find("top"));
const names = find("finder");
if (names) finder(names);
const all = find("rooms");
if (all) rooms(all);
void autoInit(createScope());
