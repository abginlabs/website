// Hot glass falls into the crystals once, when the scene is in view. Its two pictures load shortly before that, and
// without them, or for people who want no motion, the finished scene simply stands there.
import { calm, find, onSeen } from "./page";

const small = matchMedia("(max-width: 900px)");

async function picture(address: string) {
  const image = new Image();
  image.src = address;
  await image.decode();
  return `url("${image.src}")`;
}

export async function pour(section: HTMLElement) {
  const scene = find(section, "[data-scene]");
  // Somebody who is already here sees the finished scene, and nothing jumps.
  if (calm.matches || scene.getBoundingClientRect().top < innerHeight) return;
  const files = (small.matches ? scene.dataset["tall"] : scene.dataset["wide"])?.split(" ") ?? [];
  const [cold, hot] = await Promise.all(files.map(picture));
  if (!cold || !hot || scene.getBoundingClientRect().top < innerHeight) return;
  scene.style.setProperty("--cold", cold);
  scene.style.setProperty("--hot", hot);
  scene.toggleAttribute("data-ready", true);

  const done = () => {
    scene.removeAttribute("data-ready");
    scene.removeAttribute("data-poured");
  };
  // The pictures belong to one shape of the scene.
  small.addEventListener("change", done, { once: true });
  let poured = false;
  onSeen(
    scene,
    (seen) => {
      if (!seen || poured) return;
      poured = true;
      scene.toggleAttribute("data-poured", true);
      void Promise.allSettled(
        scene.getAnimations({ subtree: true }).map(({ finished }) => finished),
      ).then(done);
    },
    { share: 0.35 },
  );
}
