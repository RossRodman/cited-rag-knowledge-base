import { env } from '../../config/env';
import { createFakeEmbedder } from './fake';
import { createLocalEmbedder } from './local';
import { createOpenAiEmbedder } from './openai';
import type { Embedder } from './types';

let embedder: Embedder | null = null;

export function getEmbedder(): Embedder {
  embedder ??=
    env.EMBEDDINGS_PROVIDER === 'openai'
      ? createOpenAiEmbedder(env.OPENAI_API_KEY!, env.OPENAI_EMBEDDING_MODEL)
      : env.EMBEDDINGS_PROVIDER === 'fake'
        ? createFakeEmbedder()
        : createLocalEmbedder(env.LOCAL_EMBEDDING_MODEL, env.MODEL_CACHE_DIR);

  return embedder;
}

export function passageText({ heading, content }: { heading: string | null; content: string }) {
  return heading ? `${heading}\n\n${content}` : content;
}

export function toVectorLiteral(vector: number[]) {
  return `[${vector.map((value) => (Number.isFinite(value) ? value.toFixed(7) : '0')).join(',')}]`;
}

export type { Embedder, EmbeddingKind } from './types';
