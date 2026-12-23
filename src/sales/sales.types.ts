/** Все суммы в копейках. */
export interface Metrics {
  quantity: number;
  revenue: number;
  cost: number;
  commission: number;
  logistics: number;
  ads: number;
  expenses: number;
  profit: number;
}

/** Часть продажи, списанная из одной партии. */
export interface SaleLot {
  receiptId: number;
  receivedOn: string;
  quantity: number;
  unitCost: number;
}

export interface Sale extends Metrics {
  id: number;
  soldOn: string;
  productId: number;
  productName: string;
  marketplace: string;
  marketplaceName: string;
  unitPrice: number;
  lots: SaleLot[];
}
