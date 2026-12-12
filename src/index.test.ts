import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { margrave } from './index.ts';

describe('margrave', () => {
  it('should be defined', () => {
    assert.equal(typeof margrave, 'function');
  });
});
