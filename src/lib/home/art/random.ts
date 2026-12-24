/** Numbers that look random and come out the same on every build, so the drawings never change by themselves. */
export function seeded(seed: number): (from?: number, to?: number) => number {
  let state = seed;
  return (from = 0, to = 1) => {
    state = (state * 16807) % 2147483647;
    return from + (to - from) * (state / 2147483647);
  };
}
