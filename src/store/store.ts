import type { AppContext } from '../app/app-context.ts';
import type { Message } from '../message/message.ts';

export interface Store {
  addBorders(ctx: AppContext, borders: string[]): void;
  addMessage(message: Message): void;
  addRoots(appCtx: AppContext, roots: string[]): void;

  getRoots(): string[];
  hasRoot(root: string): boolean;
  getBorders(): string[];
  hasBorder(border: string): boolean;
  getMessages(): Message[];
}
