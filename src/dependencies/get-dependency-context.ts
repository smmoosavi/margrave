import type { FileContext } from '../files/file-context.ts';
import type { DependenciesContext } from './dependencies-context.ts';

export function getDependencyContext(
  ctx: FileContext,
  dependency: string,
): DependenciesContext {
  return { ...ctx, dependency };
}
