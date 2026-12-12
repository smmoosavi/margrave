import { readFileSync } from 'node:fs';
import detective from 'detective-typescript';
import type { FileContext } from '../files/file-context.ts';
import { getAbsoluteFilePath } from '../files/get-absolute-file-path.ts';

export function getFileDependencies(ctx: FileContext): string[] | null {
  try {
    const path = getAbsoluteFilePath(ctx);
    const source = readFileSync(path, 'utf8');
    return path.endsWith('.tsx') ? detective.tsx(source) : detective(source);
  } catch {
    return null;
  }
}
