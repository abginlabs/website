// The search of the pages outside the documentation. Its window loads when it opens for the first time.
import { createScope } from "@abgin/core/lifecycle";
import { mountDocumentationSearch } from "./search-controller";

const scope = createScope();
addEventListener("pagehide", (event) => {
  if (!event.persisted) scope.dispose();
});
mountDocumentationSearch(scope);
