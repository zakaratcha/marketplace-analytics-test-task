import type { Dashboard } from '../../../../src/analytics/analytics.types';
import { date, integer, money, pastDate } from '../../format';
import { Message } from '../Message/Message';
import { Panel } from '../Panel/Panel';
import { Cell, Table } from '../Table/Table';

interface Props {
  stock: Dashboard['stock'];
  /** Конец периода, на который посчитаны остатки. Пусто, если период не ограничен. */
  asOf: string;
}

export function Stock({ stock, asOf }: Props) {
  const products = [...Map.groupBy(stock.lots, (lot) => lot.productId).values()]
    .map((lots) => ({
      lots,
      id: lots[0]!.productId,
      name: lots[0]!.productName,
      remaining: lots.reduce((sum, lot) => sum + lot.remaining, 0),
      value: lots.reduce((sum, lot) => sum + lot.value, 0),
    }))
    .sort((a, b) => b.value - a.value);

  return (
    <Panel title={`Остатки ${pastDate(asOf) || 'сейчас'}`} id="stock">
      {products.length === 0 ? (
        <Message>На складе ничего нет.</Message>
      ) : (
        <Table>
          <thead>
            <tr>
              <Cell head>Товар и партия</Cell>
              <Cell head number>
                Стоимость
              </Cell>
              <Cell head number>
                Осталось, шт.
              </Cell>
              <Cell head number>
                Цена закупки
              </Cell>
            </tr>
          </thead>
          {products.map(({ id, name, remaining, value, lots }) => (
            <tbody key={id}>
              <tr>
                <Cell>
                  <b>{name}</b>
                </Cell>
                <Cell number>
                  <b>{money(value)}</b>
                </Cell>
                <Cell number>
                  <b>{integer(remaining)}</b>
                </Cell>
                <Cell />
              </tr>
              {lots.map((lot) => (
                <tr key={lot.receiptId}>
                  <Cell sub>партия от {date(lot.receivedOn)}</Cell>
                  <Cell sub number>
                    {money(lot.value)}
                  </Cell>
                  <Cell sub number>
                    {integer(lot.remaining)} из {integer(lot.received)}
                  </Cell>
                  <Cell sub number>
                    {money(lot.unitCost)}
                  </Cell>
                </tr>
              ))}
            </tbody>
          ))}
        </Table>
      )}
    </Panel>
  );
}
