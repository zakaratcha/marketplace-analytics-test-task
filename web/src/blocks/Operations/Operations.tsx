import { useState } from 'react';
import type { Receipt } from '../../../../src/inventory/inventory.types';
import type { Sale } from '../../../../src/sales/sales.types';
import { date, integer, money } from '../../format';
import { Message } from '../Message/Message';
import { Panel } from '../Panel/Panel';
import { SalesTable } from '../SalesTable/SalesTable';
import { Segments } from '../Segments/Segments';
import { Cell, Table } from '../Table/Table';

export function Operations({ sales, receipts }: { sales: Sale[]; receipts: Receipt[] }) {
  const [tab, setTab] = useState<'sales' | 'receipts'>('sales');

  return (
    <Panel
      title="Операции за период"
      actions={
        <Segments
          label="Вид операций"
          items={[
            { name: `Продажи (${sales.length})`, active: tab === 'sales', onClick: () => setTab('sales') },
            { name: `Поступления (${receipts.length})`, active: tab === 'receipts', onClick: () => setTab('receipts') },
          ]}
        />
      }
    >
      {tab === 'sales' ? <SalesTable sales={sales} /> : <ReceiptsTable receipts={receipts} />}
    </Panel>
  );
}

function ReceiptsTable({ receipts }: { receipts: Receipt[] }) {
  if (receipts.length === 0) {
    return <Message>За этот период поступлений нет.</Message>;
  }

  return (
    <Table>
      <thead>
        <tr>
          <Cell head>Дата</Cell>
          <Cell head>Товар</Cell>
          <Cell head number>
            Количество, шт.
          </Cell>
          <Cell head number>
            Цена закупки
          </Cell>
          <Cell head number>
            Сумма
          </Cell>
        </tr>
      </thead>
      <tbody>
        {receipts.map((receipt) => (
          <tr key={receipt.id}>
            <Cell>{date(receipt.receivedOn)}</Cell>
            <Cell>{receipt.productName}</Cell>
            <Cell number>{integer(receipt.quantity)}</Cell>
            <Cell number>{money(receipt.unitCost)}</Cell>
            <Cell number>{money(receipt.total)}</Cell>
          </tr>
        ))}
      </tbody>
      <tfoot>
        <tr>
          <Cell total colSpan={4}>
            Итого
          </Cell>
          <Cell total number>
            {money(receipts.reduce((sum, { total }) => sum + total, 0))}
          </Cell>
        </tr>
      </tfoot>
    </Table>
  );
}
