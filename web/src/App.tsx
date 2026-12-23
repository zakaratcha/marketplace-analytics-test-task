import { useEffect, useState } from 'react';
import type { Dashboard } from '../../src/analytics/analytics.types';
import type { Catalog } from '../../src/catalog/catalog.types';
import { getCatalog, getDashboard, type Period, resetDemo } from './api';
import { Details } from './components/Details';
import { Expenses } from './components/Expenses';
import { Modal } from './components/Modal';
import { Operations } from './components/Operations';
import { PeriodFilter } from './components/PeriodFilter';
import { Profitability } from './components/Profitability';
import { ReceiptForm } from './components/ReceiptForm';
import { RevenueSplit } from './components/RevenueSplit';
import { SaleForm } from './components/SaleForm';
import { Stock } from './components/Stock';
import { Summary } from './components/Summary';
import { date } from './format';
import type { Scope } from './metrics';

type Dialog = 'receipt' | 'sale' | 'reset' | null;

const RESET_WARNING = 'Все добавленные поступления и продажи удалятся, останутся данные из data/seed.json.';

export function App() {
  const [period, setPeriod] = useState<Period>({ from: '', to: '' });
  const [version, setVersion] = useState(0);
  const [data, setData] = useState<{ dashboard: Dashboard; catalog: Catalog } | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [scope, setScope] = useState<Scope | null>(null);
  const [dialog, setDialog] = useState<Dialog>(null);

  useEffect(() => {
    // Ответ на прошлый период не должен затереть более новый.
    let stale = false;
    setLoading(true);
    Promise.all([getDashboard(period), getCatalog()])
      .then(([dashboard, catalog]) => {
        if (stale) return;
        setData({ dashboard, catalog });
        setError('');
      })
      .catch((reason: Error) => !stale && setError(reason.message))
      .finally(() => !stale && setLoading(false));
    return () => {
      stale = true;
    };
  }, [period, version]);

  const closeDialog = () => setDialog(null);
  const handleSaved = () => {
    closeDialog();
    setVersion((current) => current + 1);
  };

  return (
    <div className="page">
      <header className="top">
        <h1>Аналитика продаж</h1>
        <div className="actions">
          <button type="button" onClick={() => setDialog('receipt')} disabled={!data}>
            Добавить поступление
          </button>
          <button type="button" className="primary" onClick={() => setDialog('sale')} disabled={!data}>
            Добавить продажу
          </button>
        </div>
      </header>

      <PeriodFilter period={period} onChange={setPeriod} />

      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}

      {data && (
        <main className={loading ? 'loading' : undefined} aria-busy={loading}>
          <Summary totals={data.dashboard.totals} stock={data.dashboard.stock} onOpen={setScope} />
          <RevenueSplit totals={data.dashboard.totals} />
          <Profitability report={data.dashboard.report} onOpen={setScope} />
          <div className="columns">
            <Expenses report={data.dashboard.report} totals={data.dashboard.totals} onOpen={setScope} />
            <Stock stock={data.dashboard.stock} asOf={period.to && date(period.to)} />
          </div>
          <Operations sales={data.dashboard.sales} receipts={data.dashboard.receipts} />
          <footer>
            <button type="button" className="link" onClick={() => setDialog('reset')}>
              Вернуть тестовые данные
            </button>
          </footer>
        </main>
      )}

      {data && scope && (
        <Modal title={scope.title} wide onClose={() => setScope(null)}>
          <Details scope={scope} sales={data.dashboard.sales} />
        </Modal>
      )}
      {data && dialog === 'receipt' && (
        <Modal title="Новое поступление" onClose={closeDialog}>
          <ReceiptForm products={data.catalog.products} onSaved={handleSaved} />
        </Modal>
      )}
      {data && dialog === 'sale' && (
        <Modal title="Новая продажа" onClose={closeDialog}>
          <SaleForm catalog={data.catalog} onSaved={handleSaved} />
        </Modal>
      )}
      {dialog === 'reset' && (
        <Modal title="Вернуть тестовые данные?" onClose={closeDialog}>
          <p>{RESET_WARNING}</p>
          <div className="form-actions">
            <button type="button" onClick={closeDialog}>
              Отмена
            </button>
            <button
              type="button"
              className="primary"
              onClick={() =>
                resetDemo()
                  .then(handleSaved)
                  .catch((reason: Error) => {
                    closeDialog();
                    setError(reason.message);
                  })
              }
            >
              Удалить и вернуть
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
