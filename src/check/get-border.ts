import type { FileContext } from '../files/file-context.ts';
import type { Store } from '../store/store.ts';

export function getBorder(store: Store, ctx: FileContext): string | null {
  const xs = ctx.filePath.split('/');
  while (xs.length > 0) {
    const border = xs.join('/');
    if (store.hasBorder(border)) {
      return border;
    }
    xs.pop();
  }
  return null;
}
