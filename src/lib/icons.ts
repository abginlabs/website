// The icons of the site, from the Hugeicons free set, drawn at build time as inline SVG. Swap the set here and the whole
// site follows.
import {
  ArrowLeft01Icon,
  ArrowRight01Icon,
  ArrowUp01Icon,
  BookOpen01Icon,
  Cancel01Icon,
  Clock01Icon,
  CodeIcon,
  ComputerIcon,
  DashboardSquare01Icon,
  DropletIcon,
  Home01Icon,
  LeftToRightListBulletIcon,
  Menu01Icon,
  Moon02Icon,
  Package01Icon,
  PaintBrush01Icon,
  PuzzleIcon,
  Rocket01Icon,
  Search01Icon,
  SparklesIcon,
  Sun01Icon,
  Sun03Icon,
  Settings02Icon,
  SourceCodeIcon,
  Tick02Icon,
  Bug01Icon,
  Layers01Icon,
  Wrench01Icon,
  ArrowUpRight01Icon,
  MagicWand01Icon,
  SmartPhone01Icon,
  Tag01Icon,
  GithubIcon,
  HeartIcon,
  Folder01Icon,
  Image01Icon,
  MusicNote01Icon,
  Music01Icon,
  CloudIcon,
  Mail01Icon,
  Calendar03Icon,
  Camera01Icon,
  Leaf01Icon,
  Setting06Icon,
  PreviousIcon,
  PauseIcon,
  NextIcon,
  Wifi01Icon,
  Copy01Icon,
  ArrowDown01Icon,
  ArrowRight02Icon,
  FavouriteIcon,
  FileAddIcon,
  Notification03Icon,
  PlusSignIcon,
} from "@hugeicons/core-free-icons";

type Shape = readonly (readonly [string, Readonly<Record<string, string | number>>])[];

const icons = {
  "arrow-left": ArrowLeft01Icon,
  "arrow-right": ArrowRight01Icon,
  "arrow-up": ArrowUp01Icon,
  book: BookOpen01Icon,
  close: Cancel01Icon,
  clock: Clock01Icon,
  code: CodeIcon,
  computer: ComputerIcon,
  components: DashboardSquare01Icon,
  droplet: DropletIcon,
  home: Home01Icon,
  outline: LeftToRightListBulletIcon,
  menu: Menu01Icon,
  moon: Moon02Icon,
  package: Package01Icon,
  brush: PaintBrush01Icon,
  puzzle: PuzzleIcon,
  rocket: Rocket01Icon,
  search: Search01Icon,
  sparkles: SparklesIcon,
  sun: Sun01Icon,
  "sun-rays": Sun03Icon,
  settings: Settings02Icon,
  source: SourceCodeIcon,
  check: Tick02Icon,
  bug: Bug01Icon,
  wrench: Wrench01Icon,
  external: ArrowUpRight01Icon,
  wand: MagicWand01Icon,
  phone: SmartPhone01Icon,
  tag: Tag01Icon,
  layers: Layers01Icon,
  github: GithubIcon,
  heart: HeartIcon,
  folder: Folder01Icon,
  image: Image01Icon,
  note: MusicNote01Icon,
  music: Music01Icon,
  cloud: CloudIcon,
  mail: Mail01Icon,
  calendar: Calendar03Icon,
  camera: Camera01Icon,
  leaf: Leaf01Icon,
  gear: Setting06Icon,
  previous: PreviousIcon,
  pause: PauseIcon,
  next: NextIcon,
  wifi: Wifi01Icon,
  copy: Copy01Icon,
  "arrow-down": ArrowDown01Icon,
  forward: ArrowRight02Icon,
  like: FavouriteIcon,
  "new-file": FileAddIcon,
  bell: Notification03Icon,
  plus: PlusSignIcon,
} as const satisfies Record<string, unknown>;

export type IconName = keyof typeof icons;

const attribute = (key: string) => key.replace(/[A-Z]/g, (letter) => "-" + letter.toLowerCase());

/** The shapes of an icon, without the `<svg>` around them. */
export function iconShapes(name: IconName, strokeWidth = 1.6) {
  return (icons[name] as unknown as Shape)
    .map(([tag, attributes]) => {
      const pairs = Object.entries(attributes)
        .filter(([key]) => key !== "key")
        .map(([key, value]) =>
          key === "strokeWidth" ? `stroke-width="${strokeWidth}"` : `${attribute(key)}="${value}"`,
        );
      return `<${tag} ${pairs.join(" ")} />`;
    })
    .join("");
}

export function isIconName(name: string): name is IconName {
  return Object.hasOwn(icons, name);
}
