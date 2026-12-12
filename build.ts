import { chmod, mkdir, rm } from 'node:fs/promises';

await rm('dist', { recursive: true, force: true });
await mkdir('dist', { recursive: true });
const result = await Bun.build({
  entrypoints: ['src/bin/margrave.ts'],
  target: 'node',
  format: 'cjs',
  splitting: false,
  minify: false,
  sourcemap: 'none',
  packages: 'bundle',
});
if (!result.success) throw new AggregateError(result.logs, 'CLI build failed');
if (result.outputs.length !== 1) throw new Error('Expected one CLI bundle');
await Bun.write(
  'dist/margrave.cjs',
  '#!/usr/bin/env node\n' + (await result.outputs[0]!.text()),
);
await chmod('dist/margrave.cjs', 0o755);
