export type EmbeddingKind = 'query' | 'passage';

export interface Embedder {
  /** Stored with each chunk, so vectors from different models are never compared. */
  readonly model: string;
  embed(texts: string[], kind: EmbeddingKind): Promise<number[][]>;
}
