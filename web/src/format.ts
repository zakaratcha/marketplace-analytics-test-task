const whole = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 0 });
const precise = new Intl.NumberFormat('ru-RU', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const percentFormat = new Intl.NumberFormat('ru-RU', {
  style: 'percent',
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

const minus = (text: string) => text.replace('-', '−');

/** Копейки в рубли. Дробная часть видна, только если она есть. */
export function money(kopecks: number): string {
  const format = kopecks % 100 === 0 ? whole : precise;
  return `${minus(format.format(kopecks / 100))} ₽`;
}

export const integer = (value: number) => whole.format(value);

export const count = (value: number) => `${integer(value)} шт.`;

export const percent = (share: number | null) => (share === null ? '–' : minus(percentFormat.format(share)));

export const date = (iso: string) => iso.split('-').reverse().join('.');

/** Дата по местному времени: toISOString сдвинул бы её в часовых поясах восточнее Гринвича. */
export function isoDate(value: Date): string {
  const pad = (part: number) => String(part).padStart(2, '0');
  return `${value.getFullYear()}-${pad(value.getMonth() + 1)}-${pad(value.getDate())}`;
}

/** Подпись к остаткам: прошлая дата или пустая строка, если они актуальны на сегодня. */
export const pastDate = (periodEnd: string) =>
  periodEnd && periodEnd < isoDate(new Date()) ? `на ${date(periodEnd)}` : '';
