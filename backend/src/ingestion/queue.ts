import { Document } from '../models';
import { processDocument } from './pipeline';

/** One document at a time (embedding is CPU-bound); DB status is the source of truth, so `resume()` picks up interrupted jobs. */
class IngestionQueue {
  private readonly pending = new Set<string>();
  private running = false;
  private idleWaiters: (() => void)[] = [];

  enqueue(documentId: string) {
    this.pending.add(documentId);
    void this.run();
  }

  async resume() {
    const documents = await Document.findAll({
      where: { status: ['queued', 'processing'] },
      attributes: ['id'],
      order: [['createdAt', 'ASC']],
    });

    documents.forEach(({ id }) => this.enqueue(id));

    return documents.length;
  }

  onIdle(): Promise<void> {
    if (!this.running && this.pending.size === 0) {
      return Promise.resolve();
    }

    return new Promise((resolve) => this.idleWaiters.push(resolve));
  }

  private async run() {
    if (this.running) {
      return;
    }

    this.running = true;

    try {
      for (let next = this.take(); next; next = this.take()) {
        await processDocument(next);
      }
    } finally {
      this.running = false;
      this.idleWaiters.splice(0).forEach((resolve) => resolve());
    }
  }

  private take() {
    const [next] = this.pending;

    if (next) {
      this.pending.delete(next);
    }

    return next;
  }
}

export const ingestionQueue = new IngestionQueue();
