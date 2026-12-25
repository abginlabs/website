                                                   
import { menuNavigation } from "@abgin/ui/menu";

/** The menu of commands has its keys, and its checkmark goes on and off. */
export function start(page             , scope       ) {
  const menu = page.querySelector             ('docs-stage [role="menu"]');
  if (menu) menuNavigation(menu, scope, { onLeave() {} });
}
