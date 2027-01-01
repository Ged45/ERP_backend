import { Module } from '@nestjs/common';
import { AiGatewayService } from '../ai/ai-gateway.service';
import { FunctionsService } from '../functions/functions.service';
import { RealtimeService } from '../realtime/realtime.service';
import { IntegrationsController } from './integrations.controller';

@Module({
  controllers: [IntegrationsController],
  providers: [AiGatewayService, RealtimeService, FunctionsService],
})
export class IntegrationsModule {}
