import type { FileContext } from '../files/file-context.ts';

export interface DependenciesContext extends FileContext {
  dependency: string;
}
