import { Injectable } from '@nestjs/common';
import { createRealtime, rawSql, SealedLiveQuery } from '@neon/realtime/server';

export interface HealthCheckRow {
  id: number;
  checked_at: string;
}

const HEALTH_CHECKS_QUERY =
  'SELECT id, checked_at FROM health_checks ORDER BY id DESC LIMIT 10';

@Injectable()
export class RealtimeService {
  sealHealthChecks(): Promise<SealedLiveQuery<HealthCheckRow>> {
    const secret = process.env.NEON_REALTIME_SECRET;
    const databaseUrl = process.env.DATABASE_URL;
    if (!secret) {
      throw new Error('NEON_REALTIME_SECRET is not set. Run `neon deploy` to pull it.');
    }
    if (!databaseUrl) {
      throw new Error('DATABASE_URL is not set. Run `neon deploy` to pull it.');
    }
    const db = new URL(databaseUrl).pathname.replace(/^\//, '');
    const realtime = createRealtime({ secret, db });
    return realtime.seal({ query: rawSql<HealthCheckRow>(HEALTH_CHECKS_QUERY) });
  }
}
