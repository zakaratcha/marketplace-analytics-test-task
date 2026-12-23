import type { Dashboard } from '../../../src/analytics/analytics.types';
import { date, integer, money, pastDate } from '../format';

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
    <section className="panel" id="stock">
      <h2>Остатки {pastDate(asOf) || 'сейчас'}</h2>
      {products.length === 0 ? (
        <p className="empty">На складе ничего нет.</p>
      ) : (
        <div className="scroll">
          <table>
            <thead>
              <tr>
                <th>Товар и партия</th>
                <th className="number">Стоимость</th>
                <th className="number">Осталось, шт.</th>
                <th className="number">Цена закупки</th>
              </tr>
            </thead>
            {products.map(({ id, name, remaining, value, lots }) => (
              <tbody key={id}>
                <tr>
                  <td>
                    <b>{name}</b>
                  </td>
                  <td className="number">
                    <b>{money(value)}</b>
                  </td>
                  <td className="number">
                    <b>{integer(remaining)}</b>
                  </td>
                  <td />
                </tr>
                {lots.map((lot) => (
                  <tr key={lot.receiptId} className="sub">
                    <td>партия от {date(lot.receivedOn)}</td>
                    <td className="number">{money(lot.value)}</td>
                    <td className="number">
                      {integer(lot.remaining)} из {integer(lot.received)}
                    </td>
                    <td className="number">{money(lot.unitCost)}</td>
                  </tr>
                ))}
              </tbody>
            ))}
          </table>
        </div>
      )}
    </section>
  );
}
