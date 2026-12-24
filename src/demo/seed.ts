import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { BadRequestException } from '@nestjs/common';
import { z } from 'zod';
import { MAX_KOPECKS, operationDate, quantity } from '../common/validation.js';

const SEED_PATH = join(import.meta.dirname, '../../data/seed.json');

const rubles = z
  .number('Укажите сумму числом')
  .nonnegative('Сумма не может быть отрицательной')
  .max(MAX_KOPECKS / 100, 'Сумма не может быть больше 10 000 000 ₽');
const name = z.string('Укажите название').trim().min(1, 'Укажите название');

const seedSchema = z.object({
  marketplaces: z
    .array(z.object({ code: name, name }))
    .min(1, 'Добавьте хотя бы одну площадку')
    .refine(
      (items) => new Set(items.map(({ code }) => code)).size === items.length,
      'Коды площадок не должны повторяться',
    ),
  receipts: z.array(z.object({ date: operationDate, product: name, quantity, unitCostRub: rubles })),
  sales: z.array(
    z.object({
      date: operationDate,
      marketplace: name,
      product: name,
      quantity,
      unitPriceRub: rubles,
      expensesRub: z.object({ commission: rubles, logistics: rubles, ads: rubles }, 'Укажите расходы'),
    }),
  ),
});

export type Seed = z.infer<typeof seedSchema>;

/** Проверяет содержимое файла и называет место каждой ошибки: README предлагает править его руками. */
export function parseSeed(json: string): Seed {
  let content: unknown;
  try {
    content = JSON.parse(json);
  } catch (error) {
    throw new BadRequestException(`data/seed.json: файл не читается как JSON (${(error as Error).message})`);
  }
  const result = seedSchema.safeParse(content);
  if (result.success) {
    return result.data;
  }
  throw new BadRequestException(
    result.error.issues.map(({ path, message }) => `data/seed.json, ${path.join('.')}: ${message}`),
  );
}

export const readSeed = () => parseSeed(readFileSync(SEED_PATH, 'utf8'));
