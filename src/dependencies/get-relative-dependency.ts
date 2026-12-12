import path from 'path';

import type { DependenciesContext } from './dependencies-context.ts';
import { resolveDependency } from './resolve-dependency.ts';

export function getRelativeDependency(ctx: DependenciesContext) {
  if (ctx.dependency.startsWith('.')) {
    return ctx.dependency;
  }
  const resolvedDependency = resolveDependency(ctx);
  const dir = path.dirname(ctx.filePath);
  const rel = path.relative(dir, resolvedDependency);
  if (rel.startsWith('.')) {
    return rel;
  }
  return './' + rel;
}
