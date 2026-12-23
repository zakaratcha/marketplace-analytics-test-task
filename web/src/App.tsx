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

interface Loaded {
  dashboard: Dashboard;
  catalog: Catalog;
  /** Период, за который посчитаны эти данные. Выбранный в фильтре уже может быть другим. */
  period: Period;
}

const RESET_WARNING = 'Все добавленные поступления и продажи удалятся, останутся данные из data/seed.json.';

export function App() {
  const [period, setPeriod] = useState<Period>({ from: '', to: '' });
  const [version, setVersion] = useState(0);
  const [data, setData] = useState<Loaded | null>(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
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
        setData({ dashboard, catalog, period });
        setError('');
      })
      .catch((reason: Error) => !stale && setError(reason.message))
      .finally(() => !stale && setLoading(false));
    return () => {
      stale = true;
    };
  }, [period, version]);

  const closeDialog = () => setDialog(null);
  const refresh = () => setVersion((current) => current + 1);
  const handlePeriodChange = (next: Period) => {
    setNotice('');
    setPeriod(next);
  };
  const handleSaved = (savedOn: string) => {
    const isVisible = (!period.from || savedOn >= period.from) && (!period.to || savedOn <= period.to);
    closeDialog();
    setNotice(`Операция сохранена.${isVisible ? '' : ` Её дата ${date(savedOn)} не входит в выбранный период.`}`);
    refresh();
  };
  const handleReset = () =>
    resetDemo()
      .then(() => setNotice('Тестовые данные возвращены.'))
      .catch((reason: Error) => setNotice(`Данные не сброшены. ${reason.message}`))
      .finally(() => {
        closeDialog();
        refresh();
      });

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

      <PeriodFilter period={period} onChange={handlePeriodChange} />

      <p className="notice" role="status">
        {notice}
      </p>

      {error && (
        <div className="panel" role="alert">
          <p className="error">{error}</p>
          <button type="button" onClick={refresh}>
            Повторить
          </button>
        </div>
      )}

      {/* При ошибке прежние цифры скрыты: они посчитаны за другой период. */}
      {data && !error && (
        <main className={loading ? 'loading' : undefined} aria-busy={loading}>
          <Summary totals={data.dashboard.totals} stock={data.dashboard.stock} asOf={data.period.to} onOpen={setScope} />
          <RevenueSplit totals={data.dashboard.totals} />
          <Profitability report={data.dashboard.report} onOpen={setScope} />
          <div className="columns">
            <Expenses report={data.dashboard.report} totals={data.dashboard.totals} onOpen={setScope} />
            <Stock stock={data.dashboard.stock} asOf={data.period.to} />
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
            <button type="button" className="primary" onClick={handleReset}>
              Удалить и вернуть
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
