import { useState } from 'react';
import type { Catalog } from '../../../../src/catalog/catalog.types';
import { EARLIEST_DATE } from '../../../../src/common/dates';
import { createSale } from '../../api';
import { isoDate } from '../../format';
import { EXPENSE_TYPES } from '../../metrics';
import { Field } from '../Field/Field';
import { Form, FormGroup, FormRow } from '../Form/Form';
import { integer, kopecks, text, useSubmit } from '../Form/useSubmit';
import { Input, Select } from '../Input/Input';
import { NumberInput } from '../NumberInput/NumberInput';

export function SaleForm({ catalog, onSaved }: { catalog: Catalog; onSaved: (date: string) => void }) {
  // Список товаров не меняется, пока форма открыта: иначе после обновления данных
  // в поле молча подставился бы другой товар.
  const [{ products, marketplaces }] = useState(catalog);
  const { pending, error, handleSubmit } = useSubmit(
    (form, key) =>
      createSale(
        {
          date: text(form, 'date'),
          marketplace: text(form, 'marketplace'),
          productName: text(form, 'product'),
          quantity: integer(form, 'quantity'),
          unitPrice: kopecks(form, 'unitPrice'),
          expenses: {
            commission: kopecks(form, 'commission'),
            logistics: kopecks(form, 'logistics'),
            ads: kopecks(form, 'ads'),
          },
        },
        key,
      ),
    onSaved,
  );

  return (
    <Form submitText="Добавить продажу" pending={pending} error={error} onSubmit={handleSubmit}>
      <FormRow>
        <Field label="Товар">
          <Select name="product" required>
            {products.map(({ id, name }) => (
              <option key={id} value={name}>
                {name}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Площадка">
          <Select name="marketplace" required>
            {marketplaces.map(({ code, name }) => (
              <option key={code} value={code}>
                {name}
              </option>
            ))}
          </Select>
        </Field>
      </FormRow>
      <Field label="Дата продажи">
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
        <Field label="Цена за штуку, ₽">
          <NumberInput name="unitPrice" min={0} step={0.01} required />
        </Field>
      </FormRow>
      <FormGroup legend="Расходы на всю продажу, ₽">
        {EXPENSE_TYPES.map(({ key, name }) => (
          <Field key={key} label={name}>
            <NumberInput name={key} min={0} step={0.01} defaultValue={0} required />
          </Field>
        ))}
      </FormGroup>
    </Form>
  );
}
