                                                   
import { setFileState } from "@abgin/ui/file-input";
                                          

const picture = async (site      , name        ) =>
  new File([await (await fetch(site.picture(name))).blob()], name, { type: "image/jpeg" });

/** Puts files in the field, as if people had chosen them. */
function put(input                  , files                 ) {
  const chosen = new DataTransfer();
  for (const file of files) chosen.items.add(file);
  input.files = chosen.files;
  input.dispatchEvent(new Event("change", { bubbles: true }));
}

/** A few photos are there already, and what people drop in the last zone goes up at a calm pace, to nowhere. */
export function start(page             , scope       , site      ) {
  const photos = page.querySelector                  ("#photos");
  const sending = page.querySelector                  ("#sending");
  if (!photos || !sending) return;
  const sent = new WeakSet      ();

  const send = (file      , from = 0) => {
    sent.add(file);
    let progress = from;
    const step = () => {
      if (scope.disposed || ![...(sending.files ?? [])].includes(file)) return;
      progress += 0.02 + Math.random() * 0.06;
      if (progress >= 1) {
        setFileState(sending, file, { state: "done" });
        return;
      }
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

  const choose = async () => {
    const [first, second, third] = await Promise.all([
      picture(site, "tulips.jpg"),
      picture(site, "lupines.jpg"),
      picture(site, "magnolia.jpg"),
    ]);
    if (scope.disposed) return;
    if (!photos.files?.length) put(photos, [first, second, third]);
    if (!sending.files?.length) put(sending, [first, second]);
  };

  // Fetched only when people come near.
  const near = new IntersectionObserver(
    (entries) => {
      if (!entries.some(({ isIntersecting }) => isIntersecting)) return;
      near.disconnect();
      void choose();
    },
    { rootMargin: "300px" },
  );
  near.observe(photos);
  scope.onDispose(() => {
    near.disconnect();
  });
}
