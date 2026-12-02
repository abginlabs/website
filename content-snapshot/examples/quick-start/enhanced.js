import { tabs } from "@abgin/ui/tabs";

const draftTabs = document.querySelector("#draft-tabs");
tabs.mount(draftTabs);

window.addEventListener("pagehide", (event) => {
  if (!event.persisted) tabs.unmount(draftTabs);
});
