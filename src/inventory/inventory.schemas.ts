import { z } from 'zod';

export const createReceiptSchema = z.object({
  date: z.iso.date('Укажите дату'),
  productName: z.string().trim().min(1, 'Укажите товар').max(200),
  quantity: z.int('Количество должно быть целым').positive('Количество должно быть больше нуля').max(1_000_000),
  /** Цена за штуку в копейках. */
  unitCost: z.int().nonnegative('Цена не может быть отрицательной').max(1_000_000_000),
});

export type CreateReceipt = z.infer<typeof createReceiptSchema>;
