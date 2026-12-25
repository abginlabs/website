                                                   
import { enterTogether, leaveTogether, moveTogether } from "@abgin/core/motion";

const names = ["Mina", "Omid", "Sara"];

export function start(page             , scope       ) {
  const find = (id        ) => page.querySelector             (`#${id}`);
  const onClick = (id        , run            ) => {
    const button = find(id);
    if (button) scope.listen(button, "click", run);
  };

  for (const id of ["move", "jump"])
    onClick(id, () => {
      find(id)?.parentElement?.previousElementSibling?.toggleAttribute("data-there");
    });

  const guests = find("guests");
  const addThree = () => {
    if (!guests || guests.childElementCount > 5) return;
    const rows = names.map((name) => {
      const row = document.createElement("li");
      const title = document.createElement("span");
      row.className = "list-item";
      title.className = "list-title";
      title.textContent = name;
      row.append(title);
      return row;
    });
    guests.append(...rows);
    void enterTogether(rows);
  };
  onClick("add-three", addThree);
  onClick("clear", () => {
    if (guests) void leaveTogether([...guests.children]                 );
  });
  // There is something to clear from the start.
  addThree();

  const letters = find("letters");
  onClick("mix", () => {
    if (!letters) return;
    const tiles = [...letters.children]                 ;
    moveTogether(tiles, () => {
      letters.append(...[tiles[2], tiles[0]].filter((tile) => tile !== undefined));
    });
  });
}
