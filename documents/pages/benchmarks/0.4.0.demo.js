                                                   
                                          

const pause = (time        ) => new Promise((done) => setTimeout(done, time));

/** Waits for something the engine does by itself, and gives up after a while. */
async function until(ready               , time        ) {
  const end = performance.now() + time;
  while (!ready() && performance.now() < end) await pause(50);
  return ready();
}

/** How many pictures a second the screen shows. */
function count(time        , scope       )                  {
  return new Promise((done) => {
    let first = 0;
    let frames = 0;
    const next = (now        ) => {
      if (!first) first = now;
      else frames++;
      if (now - first < time && !scope.disposed) requestAnimationFrame(next);
      else done((frames * 1000) / Math.max(now - first, 1));
    };
    requestAnimationFrame(next);
  });
}

/** The photo, wandering from side to side, so there is something new behind the glass in every frame. */
function movingPhoto(photo                  , site      ) {
  const canvas = document.createElement("canvas");
  canvas.className = "docs-photo";
  canvas.dataset["backdropSource"] = "";
  const { clientWidth: width, clientHeight: height } = photo;
  const scale = Math.min(devicePixelRatio, 2);
  canvas.width = width * scale;
  canvas.height = height * scale;
  const pen = canvas.getContext("2d");
  const size = Math.max(canvas.width / photo.naturalWidth, canvas.height / photo.naturalHeight) * 1.2;
  const [wide, tall] = [photo.naturalWidth * size, photo.naturalHeight * size];
  let frame = 0;
  const draw = (now        ) => {
    const x = (Math.sin(now / 900) + 1) / 2;
    const y = (Math.cos(now / 1300) + 1) / 2;
    pen?.drawImage(photo, (canvas.width - wide) * x, (canvas.height - tall) * y, wide, tall);
    site.glass()?.controller?.invalidateSource(canvas);
    frame = requestAnimationFrame(draw);
  };
  photo.replaceWith(canvas);
  frame = requestAnimationFrame(draw);
  return () => {
    cancelAnimationFrame(frame);
    canvas.replaceWith(photo);
  };
}

export function start(page             , scope       , site      ) {
  const test = page.querySelector             ("[data-test]");
  const stage = page.querySelector             ("docs-stage[data-photo]");
  const button = test?.querySelector("button");
  const status = test?.querySelector("[role=status]");
  if (!test || !stage || !button || !status) return;
  const panes = stage.querySelectorAll             ("[data-surface]");
  const say = (kind        , words        , share        ) => {
    const row = test.querySelector             (`[data-kind="${kind}"]`);
    row?.querySelector             (".docs-bar-line")?.style.setProperty("--share", String(share));
    const value = row?.querySelector(".docs-bar-value");
    if (value) value.textContent = words;
  };
  const wear = (kind        ) => {
    for (const pane of panes) pane.dataset["quality"] = kind;
  };
  const kinds = ["lite", "balanced", "ultra"]         ;

  const run = async () => {
    const photo = stage.querySelector                  ("img.docs-photo");
    if (!photo) return;
    button.disabled = true;
    for (const kind of kinds) say(kind, "–", 0);
    status.textContent = "Testing. Keep the glass in view for a few seconds.";
    stage.scrollIntoView({ block: "center", behavior: "instant" });
    await photo.decode().catch(() => undefined);
    const screen = await count(600, scope);
    const stop = movingPhoto(photo, site);
    try {
      for (const kind of kinds) {
        wear(kind);
        const drawn = () => (site.glass()?.controller?.stats().layers ?? 0) >= panes.length;
        if (kind !== "lite" && !(await until(drawn, 4000))) {
          say(kind, "Not on this device", 0);
          continue;
        }
        await pause(400);
        const speed = Math.min(await count(2000, scope), screen);
        say(kind, `${Math.round(speed)} frames a second`, speed / screen);
      }
      status.textContent = `Done. Your screen shows up to ${Math.round(screen)} a second.`;
    } finally {
      stop();
      wear("lite");
      button.disabled = false;
      button.textContent = "Test again";
    }
  };
  scope.listen(button, "click", () => void run());
}
