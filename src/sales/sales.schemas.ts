import { z } from 'zod';

/** Сумма в копейках. */
const money = z.int().nonnegative('Сумма не может быть отрицательной').max(1_000_000_000);

export const createSaleSchema = z.object({
  date: z.iso.date('Укажите дату'),
  marketplace: z.string().min(1, 'Укажите площадку'),
  productId: z.int().positive('Укажите товар'),
  quantity: z.int('Количество должно быть целым').positive('Количество должно быть больше нуля').max(1_000_000),
  unitPrice: money,
  /** Расходы на всю продажу, а не на штуку. */
  expenses: z.object({ commission: money, logistics: money, ads: money }),
});

export type CreateSale = z.infer<typeof createSaleSchema>;
