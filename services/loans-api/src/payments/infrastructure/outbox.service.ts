import { Injectable } from '@nestjs/common';

type OutboxRecord = {
  id?: string;
  type: string;
  source: string;
  payload: any;
  createdAt?: Date;
  publishedAt?: Date | null;
};

@Injectable()
export class OutboxService {
  private readonly records: OutboxRecord[] = [];

  async insert(record: Omit<OutboxRecord, 'id' | 'createdAt' | 'publishedAt'>): Promise<void> {
    this.records.push({ ...record, id: String(this.records.length + 1), createdAt: new Date(), publishedAt: null });
  }

  async pending(limit = 50): Promise<OutboxRecord[]> {
    return this.records.filter((r) => !r.publishedAt).slice(0, limit);
  }

  async markPublished(id: string): Promise<void> {
    const rec = this.records.find((r) => r.id === id);
    if (rec) rec.publishedAt = new Date();
  }
}

