import { createHash } from 'node:crypto';
import { EMBEDDING_DIMENSIONS } from '../../constants/documents';
import type { Embedder } from './types';

const STOP_WORDS = new Set([
  'the',
  'a',
  'an',
  'of',
  'to',
  'and',
  'or',
  'in',
  'on',
  'is',
  'are',
  'for',
  'with',
  'be',
  'by',
  'at',
  'it',
  'as',
  'what',
  'when',
  'how',
  'should',
  'does',
  'do',
]);

function bucket(token: string) {
  return createHash('md5').update(token).digest().readUInt32BE(0) % EMBEDDING_DIMENSIONS;
}

export function createFakeEmbedder(): Embedder {
  return {
    model: `fake:bow-${EMBEDDING_DIMENSIONS}`,
    async embed(texts: string[]) {
      return texts.map((text) => {
        const vector = new Array<number>(EMBEDDING_DIMENSIONS).fill(0);
        const tokens = text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];

        for (const token of tokens) {
          if (!STOP_WORDS.has(token)) {
            vector[bucket(token)] += 1;
          }
        }

        const norm = Math.hypot(...vector) || 1;

        return vector.map((value) => value / norm);
      });
    },
  };
}
