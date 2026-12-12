import type { AppContext } from '../app/app-context.ts';
import { getBorders } from '../borders/get-borders.ts';
import { checkDependency } from '../check/check-dependency.ts';
import { checkFile } from '../check/check-file.ts';
import { getDependencyContext } from '../dependencies/get-dependency-context.ts';
import { getFileDependencies } from '../dependencies/get-file-dependencies.ts';
import { getFileContext } from '../files/get-file-context.ts';
import { getTsFiles } from '../files/get-ts-files.ts';
import { getRoots } from '../roots/get-roots.ts';
import type { Store } from '../store/store.ts';

export function loadStore(ctx: AppContext, store: Store) {
  const borders = getBorders(ctx);
  store.addBorders(ctx, borders);
  const roots = getRoots(ctx);
  store.addRoots(ctx, roots);
  const files = getTsFiles(ctx);
  files.forEach((file) => {
    const fileCtx = getFileContext(ctx, file);
    checkFile(store, fileCtx);
    const dependencies = getFileDependencies(fileCtx);
    if (dependencies) {
    }
    dependencies?.forEach((dependency) => {
      const depCtx = getDependencyContext(fileCtx, dependency);
      checkDependency(store, depCtx);
    });
  });
}
