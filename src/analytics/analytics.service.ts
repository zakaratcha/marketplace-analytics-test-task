import { Injectable } from '@nestjs/common';
import { DatabaseService, loadSql } from '../database/database.service.js';
import { InventoryService } from '../inventory/inventory.service.js';
import { SalesService } from '../sales/sales.service.js';
import type { Period } from './analytics.schemas.js';
import type { Dashboard, ReportRow } from './analytics.types.js';
import { sumMetrics } from './metrics.js';

const PROFIT_REPORT = loadSql('profit-report.sql');

@Injectable()
export class AnalyticsService {
  constructor(
    private readonly db: DatabaseService,
    private readonly inventory: InventoryService,
    private readonly sales: SalesService,
  ) {}

  /** Период отбирает операции, но остатки считаются на его конец по всей истории. */
  getDashboard({ from, to }: Period): Dashboard {
    const report = this.db.all<ReportRow>(PROFIT_REPORT, { from, to });
    const lots = this.inventory.stockOn(to);

    return {
      totals: sumMetrics(report),
      report,
      sales: this.sales.listSales(from, to),
      receipts: this.inventory.listReceipts(from, to),
      stock: {
        quantity: lots.reduce((sum, lot) => sum + lot.remaining, 0),
        value: lots.reduce((sum, lot) => sum + lot.value, 0),
        lots,
      },
    };
  }
}
