import type { Product } from '../../../src/catalog/catalog.types';
import { EARLIEST_DATE } from '../../../src/common/dates';
import { createReceipt } from '../api';
import { isoDate } from '../format';
import { NumberInput } from './NumberInput';
import { integer, kopecks, text, useSubmit } from './useSubmit';

export function ReceiptForm({ products, onSaved }: { products: Product[]; onSaved: (date: string) => void }) {
  const { pending, error, handleSubmit } = useSubmit(
    (form) =>
      createReceipt({
        date: text(form, 'date'),
        productName: text(form, 'product'),
        quantity: integer(form, 'quantity'),
        unitCost: kopecks(form, 'unitCost'),
      }),
    onSaved,
  );

  return (
    <form onSubmit={handleSubmit}>
      <label>
        Товар
        <input name="product" list="products" required maxLength={200} autoComplete="off" />
        <small>Выберите из списка или введите название нового.</small>
      </label>
      <datalist id="products">
        {products.map(({ id, name }) => (
          <option key={id} value={name} />
        ))}
      </datalist>
      <label>
        Дата поступления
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
          Цена закупки за штуку, ₽
          <NumberInput name="unitCost" min={0} step={0.01} required />
        </label>
      </div>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      <div className="form-actions">
        <button type="submit" className="primary" disabled={pending}>
          {pending ? 'Сохраняем…' : 'Добавить поступление'}
        </button>
      </div>
    </form>
  );
}
