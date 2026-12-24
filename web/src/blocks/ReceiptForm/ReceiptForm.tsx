import type { Product } from '../../../../src/catalog/catalog.types';
import { EARLIEST_DATE } from '../../../../src/common/dates';
import { createReceipt } from '../../api';
import { isoDate } from '../../format';
import { Field } from '../Field/Field';
import { Form, FormRow } from '../Form/Form';
import { integer, kopecks, text, useSubmit } from '../Form/useSubmit';
import { Input } from '../Input/Input';
import { NumberInput } from '../NumberInput/NumberInput';

export function ReceiptForm({ products, onSaved }: { products: Product[]; onSaved: (date: string) => void }) {
  const { pending, error, handleSubmit } = useSubmit(
    (form, key) =>
      createReceipt(
        {
          date: text(form, 'date'),
          productName: text(form, 'product'),
          quantity: integer(form, 'quantity'),
          unitCost: kopecks(form, 'unitCost'),
        },
        key,
      ),
    onSaved,
  );

  return (
    <Form submitText="Добавить поступление" pending={pending} error={error} onSubmit={handleSubmit}>
      <Field label="Товар" hint="Выберите из списка или введите название нового.">
        <Input name="product" list="products" required maxLength={200} autoComplete="off" />
      </Field>
      <datalist id="products">
        {products.map(({ id, name }) => (
          <option key={id} value={name} />
        ))}
      </datalist>
      <Field label="Дата поступления">
        <Input
          name="date"
          type="date"
          required
          min={EARLIEST_DATE}
          max={isoDate(new Date())}
          defaultValue={isoDate(new Date())}
        />
      </Field>
      <FormRow>
        <Field label="Количество, шт.">
          <NumberInput name="quantity" min={1} step={1} required />
        </Field>
        <Field label="Цена закупки за штуку, ₽">
          <NumberInput name="unitCost" min={0} step={0.01} required />
        </Field>
      </FormRow>
    </Form>
  );
}
