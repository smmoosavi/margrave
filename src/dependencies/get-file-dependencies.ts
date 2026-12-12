import precinct from 'precinct';
import type { FileContext } from '../files/file-context.ts';
import { getAbsoluteFilePath } from '../files/get-absolute-file-path.ts';

export function getFileDependencies(ctx: FileContext) {
  try {
    return precinct.paperwork(getAbsoluteFilePath(ctx));
  } catch {
    return null;
  }
}
