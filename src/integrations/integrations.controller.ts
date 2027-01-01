import { Controller, Get, HttpException, HttpStatus, Post, Query } from '@nestjs/common';
import { AiGatewayService } from '../ai/ai-gateway.service';
import { DatabaseService } from '../database/database.service';
import { FunctionsService } from '../functions/functions.service';
import { RealtimeService } from '../realtime/realtime.service';

@Controller('api')
export class IntegrationsController {
  constructor(
    private readonly db: DatabaseService,
    private readonly ai: AiGatewayService,
    private readonly realtime: RealtimeService,
    private readonly functions: FunctionsService,
  ) {}

  @Get('db/health')
  async dbHealth() {
    const { rows } = await this.db.query<{ now: string; version: string }>(
      'SELECT now()::text AS now, version() AS version',
    );
    return { ok: true, ...rows[0] };
  }

  @Post('db/health-checks')
  async addHealthCheck() {
    const { rows } = await this.db.query<{ id: number; checked_at: string; txid: string }>(
      'INSERT INTO health_checks DEFAULT VALUES RETURNING id, checked_at, pg_current_xact_id()::text AS txid',
    );
    return rows[0];
  }

  @Get('ai/ping')
  async aiPing(@Query('prompt') prompt?: string) {
    try {
      return { ok: true, model: this.ai.modelId, text: await this.ai.ping(prompt) };
    } catch (error) {
      const failure = error as {
        message?: string;
        statusCode?: number;
        responseBody?: string;
      };
      let reason: string | undefined;
      try {
        const body = JSON.parse(failure.responseBody ?? '{}');
        reason = body.error?.unavailable_reason ?? body.unavailable_reason;
      } catch {
        reason = undefined;
      }
      const status =
        failure.statusCode && failure.statusCode >= 400 && failure.statusCode < 600
          ? failure.statusCode
          : HttpStatus.BAD_GATEWAY;
      throw new HttpException(
        {
          ok: false,
          model: this.ai.modelId,
          error: failure.message,
          unavailable_reason: reason,
        },
        status,
      );
    }
  }

  @Get('realtime/health-checks/sealed')
  sealHealthChecks() {
    return this.realtime.sealHealthChecks();
  }

  @Get('functions/hello')
  callHello() {
    return this.functions.callHello();
  }
}
