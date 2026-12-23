import { Module } from '@nestjs/common';
import { AnalyticsModule } from './analytics/analytics.module.js';
import { CatalogModule } from './catalog/catalog.module.js';
import { DatabaseModule } from './database/database.module.js';
import { DemoModule } from './demo/demo.module.js';
import { InventoryModule } from './inventory/inventory.module.js';
import { SalesModule } from './sales/sales.module.js';

@Module({
  imports: [DatabaseModule, CatalogModule, InventoryModule, SalesModule, AnalyticsModule, DemoModule],
})
export class AppModule {}
