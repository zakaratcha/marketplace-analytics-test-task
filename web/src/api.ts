import type { Dashboard } from '../../src/analytics/analytics.types';
import type { Catalog } from '../../src/catalog/catalog.types';
import type { CreateReceipt } from '../../src/inventory/inventory.schemas';
import type { CreateSale } from '../../src/sales/sales.schemas';

export interface Period {
  from: string;
  to: string;
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`/api/${path}`, init).catch(() => {
    throw new Error('Сервер не отвечает. Проверьте, что он запущен.');
  });
  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw new Error([body?.message ?? `Ошибка сервера ${response.status}`].flat().join('. '));
  }
  return (response.status === 204 ? undefined : await response.json()) as T;
}

const post = <T>(path: string, body?: unknown) =>
  request<T>(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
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
export const createReceipt = (receipt: CreateReceipt) => post<{ id: number }>('receipts', receipt);
export const createSale = (sale: CreateSale) => post<{ id: number }>('sales', sale);
export const resetDemo = () => post<void>('demo/reset');
