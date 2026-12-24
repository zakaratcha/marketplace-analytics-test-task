import './App.scss';
import { cn } from '@bem-react/classname';
import { useEffect, useState } from 'react';
import type { Dashboard } from '../../../../src/analytics/analytics.types';
import type { Catalog } from '../../../../src/catalog/catalog.types';
import { getCatalog, getDashboard, type Period } from '../../api';
import { date } from '../../format';
import type { Scope } from '../../metrics';
import { Button } from '../Button/Button';
import { Details } from '../Details/Details';
import { Expenses } from '../Expenses/Expenses';
import { Message } from '../Message/Message';
import { Modal } from '../Modal/Modal';
import { Operations } from '../Operations/Operations';
import { PeriodFilter } from '../PeriodFilter/PeriodFilter';
import { Profitability } from '../Profitability/Profitability';
import { ReceiptForm } from '../ReceiptForm/ReceiptForm';
import { ResetConfirm } from '../ResetConfirm/ResetConfirm';
import { RevenueSplit } from '../RevenueSplit/RevenueSplit';
import { SaleForm } from '../SaleForm/SaleForm';
import { Stock } from '../Stock/Stock';
import { Summary } from '../Summary/Summary';

const cnApp = cn('App');

/** Каждое открытие создаёт новый объект, поэтому два окна одного вида не перепутать. */
interface Dialog {
  kind: 'receipt' | 'sale' | 'reset';
}

interface Loaded {
  dashboard: Dashboard;
  catalog: Catalog;
  /** Период, за который посчитаны эти данные. Выбранный в фильтре уже может быть другим. */
  period: Period;
}

export function App() {
  const [period, setPeriod] = useState<Period>({ from: '', to: '' });
  const [version, setVersion] = useState(0);
  const [data, setData] = useState<Loaded | null>(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [loading, setLoading] = useState(true);
  const [scope, setScope] = useState<Scope | null>(null);
  const [dialog, setDialog] = useState<Dialog | null>(null);

  // biome-ignore lint/correctness/useExhaustiveDependencies: смена version запрашивает данные заново
  useEffect(() => {
    // Ответ на прошлый период не должен затереть более новый.
    let stale = false;
    setLoading(true);
    Promise.all([getDashboard(period), getCatalog()])
      .then(([dashboard, catalog]) => {
        if (stale) {
          return;
        }
        setData({ dashboard, catalog, period });
        setError('');
      })
      .catch((reason: Error) => !stale && setError(reason.message))
      .finally(() => !stale && setLoading(false));
    return () => {
      stale = true;
    };
  }, [period, version]);

  const openDialog = (kind: Dialog['kind']) => setDialog({ kind });
  const closeDialog = () => setDialog(null);
  // Пока шёл ответ, пользователь мог закрыть окно и открыть другое. Чужое окно не закрываем.
  const closeAnswered = () => setDialog((current) => (current === dialog ? null : current));
  const refresh = () => setVersion((current) => current + 1);
  const handlePeriodChange = (next: Period) => {
    setNotice('');
    setPeriod(next);
  };
  const handleSaved = (savedOn: string) => {
    const isVisible = (!period.from || savedOn >= period.from) && (!period.to || savedOn <= period.to);
    closeAnswered();
    setNotice(`Операция сохранена.${isVisible ? '' : ` Её дата ${date(savedOn)} не входит в выбранный период.`}`);
    refresh();
  };
  const handleReset = () => {
    closeAnswered();
    setNotice('Тестовые данные возвращены.');
    refresh();
    // Кнопка сброса внизу страницы, а сообщение и цифры вверху.
    window.scrollTo({ top: 0 });
  };

  return (
    <div className={cnApp()}>
      <header className={cnApp('Header')}>
        <h1 className={cnApp('Title')}>Аналитика продаж</h1>
        <div className={cnApp('Actions')}>
          <Button onClick={() => openDialog('receipt')} disabled={!data}>
            Добавить поступление
          </Button>
          <Button primary onClick={() => openDialog('sale')} disabled={!data}>
            Добавить продажу
          </Button>
        </div>
      </header>

      <PeriodFilter period={period} onChange={handlePeriodChange} />

      <p className={cnApp('Notice')} role="status">
        {notice}
      </p>

      {error && (
        <div className={cnApp('Error')} role="alert">
          <Message error>{error}</Message>
          <Button onClick={refresh}>Повторить</Button>
        </div>
      )}

      <p role="status">{loading && <span className={cnApp('Loading')}>Загружаем…</span>}</p>

      {/* При ошибке прежние цифры скрыты, при загрузке недоступны: они посчитаны за другой период. */}
      {data && !error && (
        <main className={cnApp('Content', { loading })} aria-busy={loading} inert={loading}>
          <Summary
            totals={data.dashboard.totals}
            stock={data.dashboard.stock}
            asOf={data.period.to}
            onOpen={setScope}
          />
          <RevenueSplit totals={data.dashboard.totals} />
          <Profitability report={data.dashboard.report} onOpen={setScope} />
          <div className={cnApp('Columns')}>
            <Expenses report={data.dashboard.report} totals={data.dashboard.totals} onOpen={setScope} />
            <Stock stock={data.dashboard.stock} asOf={data.period.to} />
          </div>
          <Operations sales={data.dashboard.sales} receipts={data.dashboard.receipts} />
          <footer>
            <Button link onClick={() => openDialog('reset')}>
              Вернуть тестовые данные
            </Button>
          </footer>
        </main>
      )}

      {data && scope && (
        <Modal title={scope.title} wide onClose={() => setScope(null)}>
          <Details scope={scope} sales={data.dashboard.sales} />
        </Modal>
      )}
      {data && dialog?.kind === 'receipt' && (
        <Modal title="Новое поступление" onClose={closeDialog}>
          <ReceiptForm products={data.catalog.products} onSaved={handleSaved} />
        </Modal>
      )}
      {data && dialog?.kind === 'sale' && (
        <Modal title="Новая продажа" onClose={closeDialog}>
          <SaleForm catalog={data.catalog} onSaved={handleSaved} />
        </Modal>
      )}
      {dialog?.kind === 'reset' && (
        <Modal title="Вернуть тестовые данные?" onClose={closeDialog}>
          <ResetConfirm onDone={handleReset} onCancel={closeDialog} />
        </Modal>
      )}
    </div>
  );
}
