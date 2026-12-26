                                                   
                                          

/** The bar draws itself together into a drop, and grows back. */
function grow(page             , site      ) {
  const bar = page.querySelector             ('[data-demo="grow"]');
  const button = page.querySelector             ('[data-demo="grow-button"]');
  if (!bar || !button) return;
  let open = true;
  button.addEventListener("click", () => {
    open = !open;
    button.textContent = open ? "Close" : "Open";
    for (const item of bar.querySelectorAll("button")) item.inert = !open;
    void site.glass()?.controller?.motion.animate(bar, { morph: open ? 1 : 0 }, { spring: "bouncy" });
  });
}

                
            
            
               
 

/** Rain on water. It falls only while someone can see it. */
function rain(page             , site      ) {
  const stage = page.querySelector('[data-demo="rain"]')?.closest("docs-stage");
  const photo = stage?.querySelector("img");
  if (!stage || !photo) return;
  const canvas = document.createElement("canvas");
  canvas.className = "docs-photo";
  canvas.dataset["backdropSource"] = "";
  canvas.width = 1140;
  canvas.height = 420;
  const pen = canvas.getContext("2d");
  if (!pen) return;
  const { width, height } = canvas;
  const pool = (from        , to        ) => {
    const water = pen.createLinearGradient(0, 0, width, height);
    water.addColorStop(0, from);
    water.addColorStop(1, to);
    return water;
  };
  const day = pool("oklch(0.86 0.08 230)", "oklch(0.88 0.1 175)");
  const night = pool("oklch(0.3 0.09 265)", "oklch(0.4 0.09 200)");
  const life = 3600;
  const drops         = Array.from({ length: 14 }, (_, index) => ({
    x: ((index * 0.381966) % 1) * width,
    y: ((index * 0.618034) % 1) * height,
    born: (-index * life) / 14,
  }));

  const draw = (now        ) => {
    const dark = site.isDark();
    pen.fillStyle = dark ? night : day;
    pen.fillRect(0, 0, width, height);
    for (const drop of drops) {
      const age = (now - drop.born) / life;
      if (age >= 1) {
        drop.born = now;
        drop.x = Math.random() * width;
        drop.y = Math.random() * height;
        continue;
      }
      for (let ring = 0; ring < 4; ring++) {
        const size = age * 190 - ring * 17;
        if (size <= 0) continue;
        pen.beginPath();
        pen.ellipse(drop.x, drop.y, size, size * 0.72, 0, 0, Math.PI * 2);
        pen.lineWidth = 7 - ring;
        pen.strokeStyle = `oklch(${dark ? "0.8 0.13" : "0.55 0.17"} ${190 + ring * 45} / ${(1 - age) * (0.9 - ring * 0.15)})`;
        pen.stroke();
      }
    }
    site.glass()?.controller?.invalidateSource(canvas);
  };

  let frame = 0;
  const fall = (now        ) => {
    draw(now);
    frame = requestAnimationFrame(fall);
  };
  draw(0);
  photo.replaceWith(canvas);
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  new IntersectionObserver(([entry]) => {
    cancelAnimationFrame(frame);
    if (entry?.isIntersecting) frame = requestAnimationFrame(fall);
  }).observe(stage);
}

export function start(page             , _scope       , site      ) {
  grow(page, site);
  rain(page, site);
}
