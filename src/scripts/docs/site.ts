import type { Scope } from "@abgin/core/lifecycle";
import type { ProductionGlassLoader } from "@abgin/glass/loader";
import { pictures } from "virtual:abgin/pictures";
import { glass } from "./glass";
import { chooseMode, isDark, onLook, type Mode } from "./looks";

/**
 * All that a demo knows about this website. The demos are written in the repository of the framework (docs/pages), and
 * the old ones stay, so nothing here may go away or change its meaning.
 */
export interface Site {
  isDark(): boolean;
  style(): string;
  prepare(themes?: readonly string[]): Promise<unknown>;
  chooseMode(mode: Mode): void;
  onLook(scope: Scope, tell: () => void): void;
  glass(): ProductionGlassLoader | undefined;
  picture(name: string): string;
}

export const site: Site = {
  isDark,
  style: () => window.abginDocs.look.style,
  prepare: (themes) => window.abginDocs.prepare(themes),
  chooseMode,
  onLook,
  glass: () => glass,
  picture(name) {
    const address = pictures[name];
    if (!address) throw new Error(`There is no picture ${name}.`);
    return address;
  },
};
