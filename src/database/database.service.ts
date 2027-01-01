import { Injectable, OnModuleDestroy } from '@nestjs/common';
import { Pool, QueryResult, QueryResultRow } from 'pg';
import { createPool } from './neon.provider';

@Injectable()
export class DatabaseService implements OnModuleDestroy {
  private pool?: Pool;

  private get client(): Pool {
    if (!this.pool) {
      this.pool = createPool(process.env.DATABASE_URL);
    }
    return this.pool;
  }

  query<T extends QueryResultRow = QueryResultRow>(
    text: string,
    values?: unknown[],
  ): Promise<QueryResult<T>> {
    return this.client.query<T>(text, values);
  }

  async onModuleDestroy(): Promise<void> {
    await this.pool?.end();
  }
}
