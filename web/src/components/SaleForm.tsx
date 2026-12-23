import type { Catalog } from '../../../src/catalog/catalog.types';
import { EARLIEST_DATE } from '../../../src/common/dates';
import { createSale } from '../api';
import { isoDate } from '../format';
import { EXPENSE_TYPES } from '../metrics';
import { NumberInput } from './NumberInput';
import { integer, kopecks, text, useSubmit } from './useSubmit';

export function SaleForm({ catalog, onSaved }: { catalog: Catalog; onSaved: (date: string) => void }) {
  const { pending, error, handleSubmit } = useSubmit(
    (form) =>
      createSale({
        date: text(form, 'date'),
        marketplace: text(form, 'marketplace'),
        productId: integer(form, 'productId'),
        quantity: integer(form, 'quantity'),
        unitPrice: kopecks(form, 'unitPrice'),
        expenses: {
          commission: kopecks(form, 'commission'),
          logistics: kopecks(form, 'logistics'),
          ads: kopecks(form, 'ads'),
        },
      }),
    onSaved,
  );

  return (
    <form onSubmit={handleSubmit}>
      <div className="fields">
        <label>
          Товар
          <select name="productId" required>
            {catalog.products.map(({ id, name }) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Площадка
          <select name="marketplace" required>
            {catalog.marketplaces.map(({ code, name }) => (
              <option key={code} value={code}>
                {name}
              </option>
            ))}
          </select>
        </label>
      </div>
      <label>
        Дата продажи
        <input
          name="date"
          type="date"
          required
          min={EARLIEST_DATE}
          max={isoDate(new Date())}
          defaultValue={isoDate(new Date())}
        />
      </label>
      <div className="fields">
        <label>
          Количество, шт.
          <NumberInput name="quantity" min={1} step={1} required />
        </label>
        <label>
          Цена за штуку, ₽
          <NumberInput name="unitPrice" min={0} step={0.01} required />
        </label>
      </div>
      <fieldset>
        <legend>Расходы на всю продажу, ₽</legend>
        <div className="fields">
          {EXPENSE_TYPES.map(({ key, name }) => (
            <label key={key}>
              {name}
              <NumberInput name={key} min={0} step={0.01} defaultValue={0} required />
            </label>
          ))}
        </div>
      </fieldset>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      <div className="form-actions">
        <button type="submit" className="primary" disabled={pending}>
          {pending ? 'Сохраняем…' : 'Добавить продажу'}
        </button>
      </div>
    </form>
  );
}
