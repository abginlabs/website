import type { Scope } from "@abgin/core/lifecycle";
import { setFileState } from "@abgin/ui/file-input";
import tulips from "../assets/docs/pictures/tulips.jpg?url";
import lupines from "../assets/docs/pictures/lupines.jpg?url";
import magnolia from "../assets/docs/pictures/magnolia.jpg?url";

const picture = async (url: string, name: string) =>
  new File([await (await fetch(url)).blob()], name, { type: "image/jpeg" });

/** Puts files in the field, as if people had chosen them. */
function put(input: HTMLInputElement, files: readonly File[]) {
  const chosen = new DataTransfer();
  for (const file of files) chosen.items.add(file);
  input.files = chosen.files;
  input.dispatchEvent(new Event("change", { bubbles: true }));
}

/** A few photos are there already, and what people drop in the last zone goes up at a calm pace, to nowhere. */
export function start(page: HTMLElement, scope: Scope) {
  const photos = page.querySelector<HTMLInputElement>("#photos");
  const sending = page.querySelector<HTMLInputElement>("#sending");
  if (!photos || !sending) return;
  const sent = new WeakSet<File>();

  const send = (file: File, from = 0) => {
    sent.add(file);
    let progress = from;
    const step = () => {
      if (scope.disposed || ![...(sending.files ?? [])].includes(file)) return;
      progress += 0.02 + Math.random() * 0.06;
      if (progress >= 1) return setFileState(sending, file, { state: "done" });
      setFileState(sending, file, { progress });
      setTimeout(step, 160);
    };
    step();
  };
  scope.listen(sending, "change", () => {
    // The list is drawn first, and then it can say how far a file is.
    requestAnimationFrame(() => {
      for (const file of sending.files ?? []) if (!sent.has(file)) send(file);
    });
  });

  // Fetched only when people come near.
  const near = new IntersectionObserver(
    async (entries) => {
      if (!entries.some(({ isIntersecting }) => isIntersecting)) return;
      near.disconnect();
      const [first, second, third] = await Promise.all([
        picture(tulips, "tulips.jpg"),
        picture(lupines, "lupines.jpg"),
        picture(magnolia, "magnolia.jpg"),
      ]);
      if (scope.disposed || !first || !second || !third) return;
      if (!photos.files?.length) put(photos, [first, second, third]);
      if (!sending.files?.length) put(sending, [first, second]);
    },
    { rootMargin: "300px" },
  );
  near.observe(photos);
  scope.onDispose(() => near.disconnect());
}
