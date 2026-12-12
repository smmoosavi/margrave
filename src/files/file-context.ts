import type { AppContext } from '../app/app-context.ts';

export interface FileContext extends AppContext {
  filePath: string;
}
