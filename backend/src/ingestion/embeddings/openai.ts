import OpenAI from 'openai';
import { EMBEDDING_DIMENSIONS } from '../../constants/documents';
import type { Embedder } from './types';

/** text-embedding-3-* can shorten vectors natively; 384 dims keeps one schema for every provider. */
export function createOpenAiEmbedder(apiKey: string, model: string): Embedder {
  const client = new OpenAI({ apiKey });

  return {
    model: `openai:${model}@${EMBEDDING_DIMENSIONS}`,
    async embed(texts: string[]) {
      const response = await client.embeddings.create({
        model,
        input: texts,
        dimensions: EMBEDDING_DIMENSIONS,
      });

      return response.data.sort((a, b) => a.index - b.index).map((item) => item.embedding);
    },
  };
}
