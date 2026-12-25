import { createScope } from "@abgin/core/lifecycle";
import { autoInit } from "@abgin/ui/auto";
import { start } from "@abgin/widgets";
import { SCRIPTS } from "../scripts";
import { dial } from "./dial";
import { trays } from "./trays";

const find = (name: string) => document.querySelector<HTMLElement>(`[data-${name}]`);
const top = find("top");
const first = find("dial");
if (first) {
  dial(first);
  if (top)
    new IntersectionObserver(([seen]) =>
      top.toggleAttribute("data-past", !seen?.isIntersecting),
    ).observe(first.querySelector(".dial-words")!);
}
const gallery = find("gallery");
if (gallery) trays(gallery);
start(...SCRIPTS);
void autoInit(createScope());
