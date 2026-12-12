import type { DependenciesContext } from '../dependencies/dependencies-context.ts';
import { getFileContext } from '../files/get-file-context.ts';
import {
  createInvalidAbsoluteImportMessage,
  createInvalidBorderImportMessage,
  createInvalidRelativeImportMessage,
} from '../message/message.ts';
import type { Store } from '../store/store.ts';
import { getBorder } from './get-border.ts';
import { getDependencyType } from './get-dependency-type.ts';
import { getRelativeDependency } from '../dependencies/get-relative-dependency.ts';
import { resolveDependency } from '../dependencies/resolve-dependency.ts';

export function checkDependency(store: Store, ctx: DependenciesContext) {
  const dependencyType = getDependencyType(store, ctx);
  if (dependencyType === 'external') {
    return;
  }

  const border = getBorder(store, ctx);
  const resolvedDependency = resolveDependency(ctx);
  const dependencyCtx = getFileContext(ctx, resolvedDependency);
  const dependencyBorder = getBorder(store, dependencyCtx);
  if (resolvedDependency === border) {
    store.addMessage(createInvalidBorderImportMessage(ctx, null));
    return;
  }
  if (dependencyType === 'absolute') {
    if (border && border === dependencyBorder) {
      const relativeDependency = getRelativeDependency(ctx);
      store.addMessage(
        createInvalidAbsoluteImportMessage(ctx, relativeDependency),
      );
      return;
    }
    if (dependencyBorder && ctx.dependency !== dependencyBorder) {
      store.addMessage(
        createInvalidAbsoluteImportMessage(ctx, dependencyBorder),
      );
    }
  }
  if (dependencyType === 'relative') {
    if (dependencyBorder && border !== dependencyBorder) {
      store.addMessage(
        createInvalidRelativeImportMessage(ctx, dependencyBorder),
      );
    }
  }
}
