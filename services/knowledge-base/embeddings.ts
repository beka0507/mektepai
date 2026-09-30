export interface EmbeddingProvider {
  embed(text: string): Promise<number[] | null>;
}

export class UnconfiguredEmbeddingProvider implements EmbeddingProvider {
  async embed(): Promise<null> {
    return null;
  }
}