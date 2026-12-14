import path from 'node:path';
import { EMBEDDING_DIMENSIONS } from '../../constants/documents';
import type { Embedder, EmbeddingKind } from './types';

// bge-* v1.5 recommends this instruction for short retrieval queries (not for passages).
const QUERY_INSTRUCTION = 'Represent this sentence for searching relevant passages: ';

type FeatureExtractor = (
  texts: string[],
  options: { pooling: 'cls'; normalize: boolean },
) => Promise<{ dims: number[]; tolist(): number[][] }>;

export function createLocalEmbedder(modelId: string, cacheDir: string): Embedder {
  let extractor: Promise<FeatureExtractor> | null = null;

  const load = () => {
    extractor ??= import('@huggingface/transformers').then(async ({ env, pipeline }) => {
      env.cacheDir = path.resolve(cacheDir);
      console.log(`Loading embedding model ${modelId}…`);

      return (await pipeline('feature-extraction', modelId, {
        dtype: 'q8',
      })) as unknown as FeatureExtractor;
    });

    return extractor;
  };

  return {
    model: `local:${modelId}`,
    async embed(texts: string[], kind: EmbeddingKind) {
      const extract = await load();
      const input = kind === 'query' ? texts.map((t) => QUERY_INSTRUCTION + t) : texts;
      const output = await extract(input, { pooling: 'cls', normalize: true });

      if (output.dims[1] !== EMBEDDING_DIMENSIONS) {
        throw new Error(
          `${modelId} returned ${output.dims[1]}-dim vectors; expected ${EMBEDDING_DIMENSIONS}`,
        );
      }

      return output.tolist();
    },
  };
}
