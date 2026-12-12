import type { FileContext } from '../files/file-context.ts';
import type { Store } from '../store/store.ts';
import { getBorder } from './get-border.ts';
import { createBorderLessFileMessage } from '../message/message.ts';

export function checkFile(store: Store, ctx: FileContext) {
  const border = getBorder(store, ctx);
  if (!border) {
    store.addMessage(createBorderLessFileMessage(ctx));
  }
}
