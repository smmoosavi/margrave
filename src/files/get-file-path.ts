import type { FileContext } from './file-context.ts';

export function getFilePath(ctx: FileContext) {
  return ctx.filePath;
}
