import { z } from 'zod';
import { money, operationDate, quantity } from '../common/validation.js';

export const createSaleSchema = z.object({
  date: operationDate,
  marketplace: z.string('Укажите площадку').min(1, 'Укажите площадку'),
  productId: z.int('Укажите товар').positive('Укажите товар'),
  quantity,
  unitPrice: money,
  /** Расходы на всю продажу, а не на штуку. */
  expenses: z.object({ commission: money, logistics: money, ads: money }, 'Укажите расходы'),
});

export type CreateSale = z.infer<typeof createSaleSchema>;
