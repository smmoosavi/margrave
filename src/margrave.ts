import { getAppContext } from './app/get-app-context.ts';
import { loadStore } from './load-store/laod-store.ts';
import { logMessages } from './message/log-messages.ts';
import { createStore } from './store/create-store.ts';

export interface Options {
  nodePath: string;
  root: string;
}

export function margrave(options: Options) {
  const { nodePath, root } = options;
  const store = createStore();
  const ctx = getAppContext(nodePath, root);
  loadStore(ctx, store);
  const messages = store.getMessages();
  logMessages(messages);
  return messages.length;
}
