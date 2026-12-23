import { z } from 'zod';
import { money, operationDate, quantity } from '../common/validation.js';

export const createReceiptSchema = z.object({
  date: operationDate,
  productName: z.string('Укажите товар').trim().min(1, 'Укажите товар').max(200, 'Название длиннее 200 символов'),
  quantity,
  /** Цена за штуку. */
  unitCost: money,
});

export type CreateReceipt = z.infer<typeof createReceiptSchema>;
