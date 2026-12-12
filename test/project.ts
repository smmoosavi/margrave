import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach } from 'node:test';

interface Tree {
  [name: string]: string | Tree;
}

export function useProject() {
  const roots: string[] = [];
  afterEach(() => {
    for (const root of roots.splice(0))
      rmSync(root, { recursive: true, force: true });
  });
  return (tree: Tree) => {
    const root = mkdtempSync(join(tmpdir(), 'margrave-test-'));
    roots.push(root);
    function writeTree(dir: string, entries: Tree) {
      mkdirSync(dir, { recursive: true });
      for (const [name, content] of Object.entries(entries)) {
        const path = join(dir, name);
        if (typeof content === 'string') writeFileSync(path, content);
        else writeTree(path, content);
      }
    }
    writeTree(root, tree);
    return root;
  };
}
