import { Injectable } from '@nestjs/common';
import { functionBaseUrl } from '@neon/env';

@Injectable()
export class FunctionsService {
  async callHello(): Promise<{ url: string; status: number; body: string }> {
    const url = functionBaseUrl('hello');
    const response = await fetch(url);
    return {
      url,
      status: response.status,
      body: await response.text(),
    };
  }
}
