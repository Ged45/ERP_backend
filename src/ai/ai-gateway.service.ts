import { Injectable } from '@nestjs/common';
import { neon } from '@neon/ai-sdk-provider';
import { generateText } from 'ai';

// Override with NEON_AI_GATEWAY_MODEL. Get the model list from GET $NEON_AI_GATEWAY_BASE_URL/v1/models.
const DEFAULT_MODEL = 'amazon-ergo-1-0';

@Injectable()
export class AiGatewayService {
  readonly modelId = process.env.NEON_AI_GATEWAY_MODEL ?? DEFAULT_MODEL;

  async ping(prompt = 'Reply with a short greeting for an ERP backend.'): Promise<string> {
    const { text } = await generateText({
      model: neon(this.modelId),
      prompt,
    });
    return text;
  }
}
