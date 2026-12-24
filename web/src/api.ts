import type { Dashboard } from '../../src/analytics/analytics.types';
import type { Catalog } from '../../src/catalog/catalog.types';
import type { CreateReceipt } from '../../src/inventory/inventory.schemas';
import type { CreateSale } from '../../src/sales/sales.schemas';

export interface Period {
  from: string;
  to: string;
}

/** Понятного ответа нет. Если это была запись, неизвестно, выполнил ли её сервер. */
export class NoAnswerError extends Error {}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;
  let body: unknown;
  try {
    response = await fetch(`/api/${path}`, init);
    body = response.status === 204 ? undefined : await response.json();
  } catch {
    throw new NoAnswerError('Сервер не отвечает. Проверьте, что он запущен.');
  }
  if (!response.ok) {
    const { message = [] } = (body ?? {}) as { message?: string | string[] };
    const reason = [message].flat().join('. ').trim();
    // Коды выше 500 присылает прокси перед сервером: выполнен ли запрос, он не знает.
    if (!reason || response.status > 500) {
      throw new NoAnswerError(`Сервер не отвечает, ошибка ${response.status}.`);
    }
    throw new Error(reason);
  }
  return body as T;
}

/** Ключ один на открытую форму: по нему сервер узнаёт повторную отправку той же операции. */
const postOperation = (path: string, operation: object, key: string) =>
  request<{ id: number }>(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Idempotency-Key': key },
    body: JSON.stringify(operation),
  });

export function getDashboard({ from, to }: Period): Promise<Dashboard> {
  const query = new URLSearchParams();
  if (from) {
    query.set('from', from);
  }
  if (to) {
    query.set('to', to);
  }
  return request(`dashboard?${query}`);
}

export const getCatalog = () => request<Catalog>('catalog');
export const createReceipt = (receipt: CreateReceipt, key: string) => postOperation('receipts', receipt, key);
export const createSale = (sale: CreateSale, key: string) => postOperation('sales', sale, key);
export const resetDemo = () => request<void>('demo/reset', { method: 'POST' });
