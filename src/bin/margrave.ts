import { parseArgs } from 'node:util';
import { margrave } from '../index.ts';

const { values } = parseArgs({
  options: { 'max-errors': { type: 'string', default: '0' } },
  strict: false,
});
const value = values['max-errors'];
const maxErrors = Number(value);

if (typeof value !== 'string' || !/^(?:-1|\d+)$/.test(value)) {
  console.error('--max-errors requires a non-negative integer or -1');
  process.exitCode = 2;
} else {
  const errors = margrave({ nodePath: process.cwd(), root: 'src' });
  if (maxErrors !== -1 && errors > maxErrors) {
    process.exitCode = 1;
  }
}
