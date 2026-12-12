import path from 'path';
import { getAppPath } from '../app/get-app-path.ts';
import type { FileContext } from './file-context.ts';

export function getAbsoluteFilePath(ctx: FileContext) {
  return path.join(getAppPath(ctx), ctx.filePath);
}
