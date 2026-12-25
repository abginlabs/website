import type { Scope } from "@abgin/core/lifecycle";
import { menuNavigation } from "@abgin/ui/menu";

/** The menu of commands has its keys, and its checkmark goes on and off. */
export function start(page: HTMLElement, scope: Scope) {
  const menu = page.querySelector<HTMLElement>('docs-stage [role="menu"]');
  if (menu) menuNavigation(menu, scope, { onLeave() {} });
}
