import type { Scope } from "@abgin/core/lifecycle";

/** A row that is closed hides its text from a link that points into it, so the row opens. */
function openTarget() {
  const target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
  const row = target?.closest("details");
  if (row) row.open = true;
}

export function mountRows(scope: Scope) {
  scope.listen(window, "hashchange", openTarget);
  openTarget();
}
