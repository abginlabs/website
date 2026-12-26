// A link with `data-look` takes its style or its theme along: the documentation reads it before it draws anything.
const key = "abgin.docs.look";

function keep({ target }: Event) {
  const link = (target as Element).closest<HTMLAnchorElement>("a[data-look]");
  if (!link) return;
  try {
    const before = JSON.parse(localStorage.getItem(key) ?? "{}") as object;
    const look = JSON.parse(link.dataset["look"] ?? "{}") as object;
    localStorage.setItem(key, JSON.stringify({ ...before, ...look }));
  } catch {
    // Storage can be blocked. The link still leads to the components.
  }
}
document.addEventListener("click", keep);
// The middle button opens it in a tab of its own.
document.addEventListener("auxclick", keep);
