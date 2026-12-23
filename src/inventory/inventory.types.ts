/** Все суммы в копейках. */
export interface Receipt {
  id: number;
  receivedOn: string;
  productId: number;
  productName: string;
  quantity: number;
  unitCost: number;
  total: number;
}

export interface StockLot {
  receiptId: number;
  productId: number;
  productName: string;
  receivedOn: string;
  received: number;
  remaining: number;
  unitCost: number;
  value: number;
}
