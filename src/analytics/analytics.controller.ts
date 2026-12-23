import { Controller, Get, Query } from '@nestjs/common';
import { type Period, periodSchema } from './analytics.schemas.js';
import { AnalyticsService } from './analytics.service.js';
import type { Dashboard } from './analytics.types.js';

@Controller('dashboard')
export class AnalyticsController {
  constructor(private readonly analytics: AnalyticsService) {}

  @Get()
  getDashboard(@Query({ schema: periodSchema }) period: Period): Dashboard {
    return this.analytics.getDashboard(period);
  }
}
