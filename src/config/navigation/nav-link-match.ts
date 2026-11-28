/** Rotas que precisam de `end` no NavLink (têm sub-rotas no menu ou na app). */
export function pathsRequiringExactMatch(paths: readonly string[]): Set<string> {
  const exact = new Set<string>();

  for (const path of paths) {
    const hasNested = paths.some(
      (other) => other !== path && other.startsWith(`${path}/`),
    );
    if (hasNested) {
      exact.add(path);
    }
  }

  return exact;
}
