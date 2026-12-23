import { Controller, HttpCode, Post } from '@nestjs/common';
import { DemoService } from './demo.service.js';

@Controller('demo')
export class DemoController {
  constructor(private readonly demo: DemoService) {}

  @Post('reset')
  @HttpCode(204)
  reset(): void {
    this.demo.reset();
  }
}
