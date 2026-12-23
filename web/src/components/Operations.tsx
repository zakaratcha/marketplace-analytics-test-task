import { useState } from 'react';
import type { Receipt } from '../../../src/inventory/inventory.types';
import type { Sale } from '../../../src/sales/sales.types';
import { date, integer, money } from '../format';
import { SalesTable } from './SalesTable';

export function Operations({ sales, receipts }: { sales: Sale[]; receipts: Receipt[] }) {
  const [tab, setTab] = useState<'sales' | 'receipts'>('sales');

  return (
    <section className="panel">
      <div className="panel-head">
        <h2>Операции за период</h2>
        <div className="segments" role="group" aria-label="Вид операций">
          <button type="button" aria-pressed={tab === 'sales'} onClick={() => setTab('sales')}>
            Продажи ({sales.length})
          </button>
          <button type="button" aria-pressed={tab === 'receipts'} onClick={() => setTab('receipts')}>
            Поступления ({receipts.length})
          </button>
        </div>
      </div>
      {tab === 'sales' ? <SalesTable sales={sales} /> : <ReceiptsTable receipts={receipts} />}
    </section>
  );
}

function ReceiptsTable({ receipts }: { receipts: Receipt[] }) {
  if (receipts.length === 0) return <p className="empty">За этот период поступлений нет.</p>;

  return (
    <div className="scroll">
      <table>
        <thead>
          <tr>
            <th>Дата</th>
            <th>Товар</th>
            <th className="number">Количество, шт.</th>
            <th className="number">Цена закупки</th>
            <th className="number">Сумма</th>
          </tr>
        </thead>
        <tbody>
          {receipts.map((receipt) => (
            <tr key={receipt.id}>
              <td>{date(receipt.receivedOn)}</td>
              <td>{receipt.productName}</td>
              <td className="number">{integer(receipt.quantity)}</td>
              <td className="number">{money(receipt.unitCost)}</td>
              <td className="number">{money(receipt.total)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <td colSpan={4}>Итого</td>
            <td className="number">{money(receipts.reduce((sum, { total }) => sum + total, 0))}</td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}
