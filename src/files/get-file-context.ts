import type { AppContext } from '../app/app-context.ts';
import type { FileContext } from './file-context.ts';

export function getFileContext(ctx: AppContext, filePath: string): FileContext {
  return { ...ctx, filePath };
}
