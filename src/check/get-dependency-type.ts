import type { DependenciesContext } from '../dependencies/dependencies-context.ts';
import { getDependencyRoot } from '../dependencies/get-dependency-root.ts';
import type { Store } from '../store/store.ts';

export type DependencyType = 'external' | 'absolute' | 'relative';

export function getDependencyType(
  store: Store,
  ctx: DependenciesContext,
): DependencyType {
  if (ctx.dependency.startsWith('.')) {
    return 'relative';
  }
  if (store.hasRoot(getDependencyRoot(ctx))) {
    return 'absolute';
  }
  return 'external';
}
