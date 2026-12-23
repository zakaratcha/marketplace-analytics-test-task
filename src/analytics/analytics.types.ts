import type { Receipt, StockLot } from '../inventory/inventory.types.js';
import type { Metrics, Sale } from '../sales/sales.types.js';

export interface ReportRow extends Metrics {
  productId: number;
  productName: string;
  marketplace: string;
  marketplaceName: string;
}

export interface Dashboard {
  totals: Metrics;
  /** Строка на каждую пару товар и площадка. */
  report: ReportRow[];
  sales: Sale[];
  receipts: Receipt[];
  stock: { quantity: number; value: number; lots: StockLot[] };
}
