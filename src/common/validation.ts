import { z } from 'zod';
import { EARLIEST_DATE } from './dates.js';

const HOUR = 60 * 60 * 1000;

/**
 * Сегодняшняя дата в самом восточном часовом поясе (UTC+14).
 * Сервер может работать по UTC, и без запаса он отклонял бы операции,
 * введённые в России сразу после полуночи.
 */
const latestToday = () => new Date(Date.now() + 14 * HOUR).toISOString().slice(0, 10);

/** Дата состоявшейся операции. Опечатка в годе сдвинула бы очередь FIFO или завысила остатки. */
export const operationDate = z.iso
  .date({ error: 'Укажите дату', abort: true })
  .refine((date) => date >= EARLIEST_DATE, 'Слишком старая дата, проверьте год')
  .refine((date) => date <= latestToday(), 'Дата не может быть в будущем');

export const quantity = z
  .int('Количество должно быть целым числом')
  .positive('Количество должно быть больше нуля')
  .max(1_000_000, 'Количество не может быть больше 1 000 000');

export const MAX_KOPECKS = 1_000_000_000;

/** Сумма в копейках. */
export const money = z
  .int('Сумма должна быть числом')
  .nonnegative('Сумма не может быть отрицательной')
  .max(MAX_KOPECKS, 'Сумма не может быть больше 10 000 000 ₽');
