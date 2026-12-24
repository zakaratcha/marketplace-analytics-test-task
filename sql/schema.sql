-- Все суммы хранятся в копейках целыми числами, даты в формате ГГГГ-ММ-ДД.

CREATE TABLE IF NOT EXISTS marketplaces (
  code TEXT PRIMARY KEY,
  name TEXT NOT NULL
) STRICT;

CREATE TABLE IF NOT EXISTS products (
  id   INTEGER PRIMARY KEY,
  name TEXT NOT NULL UNIQUE
) STRICT;

-- Поступление и есть партия FIFO.
CREATE TABLE IF NOT EXISTS receipts (
  id          INTEGER PRIMARY KEY,
  product_id  INTEGER NOT NULL REFERENCES products (id),
  received_on TEXT    NOT NULL,
  quantity    INTEGER NOT NULL CHECK (quantity > 0),
  unit_cost   INTEGER NOT NULL CHECK (unit_cost >= 0)
) STRICT;

CREATE INDEX IF NOT EXISTS receipts_fifo ON receipts (product_id, received_on, id);

CREATE TABLE IF NOT EXISTS sales (
  id          INTEGER PRIMARY KEY,
  product_id  INTEGER NOT NULL REFERENCES products (id),
  marketplace TEXT    NOT NULL REFERENCES marketplaces (code),
  sold_on     TEXT    NOT NULL,
  quantity    INTEGER NOT NULL CHECK (quantity > 0),
  unit_price  INTEGER NOT NULL CHECK (unit_price >= 0)
) STRICT;

CREATE INDEX IF NOT EXISTS sales_fifo ON sales (product_id, sold_on, id);
CREATE INDEX IF NOT EXISTS sales_period ON sales (sold_on);

CREATE TABLE IF NOT EXISTS sale_expenses (
  sale_id INTEGER NOT NULL REFERENCES sales (id) ON DELETE CASCADE,
  type    TEXT    NOT NULL CHECK (type IN ('commission', 'logistics', 'ads')),
  amount  INTEGER NOT NULL CHECK (amount >= 0),
  PRIMARY KEY (sale_id, type)
) STRICT;

-- Результат расчёта FIFO: из какой партии и сколько штук ушло в продажу.
-- Таблица производная, её всегда можно пересчитать по receipts и sales.
CREATE TABLE IF NOT EXISTS fifo_allocations (
  sale_id    INTEGER NOT NULL REFERENCES sales (id) ON DELETE CASCADE,
  receipt_id INTEGER NOT NULL REFERENCES receipts (id) ON DELETE CASCADE,
  quantity   INTEGER NOT NULL CHECK (quantity > 0),
  PRIMARY KEY (sale_id, receipt_id)
) STRICT;

CREATE INDEX IF NOT EXISTS fifo_allocations_receipt ON fifo_allocations (receipt_id);

-- Уже сохранённые запросы. Повторная отправка с тем же ключом не создаёт дубль.
CREATE TABLE IF NOT EXISTS operation_requests (
  key          TEXT    PRIMARY KEY,
  payload      TEXT    NOT NULL,
  operation_id INTEGER NOT NULL
) STRICT;

-- Финансовый результат каждой продажи. Прибыль считается только здесь:
-- и сводный отчёт, и детализация читают это представление.
-- Партии и расходы сворачиваются до соединения с продажей, иначе продажа
-- из двух партий с тремя расходами задвоила бы суммы.
CREATE VIEW IF NOT EXISTS sale_financials AS
WITH costs AS (
  SELECT a.sale_id, SUM(a.quantity * r.unit_cost) AS cost
  FROM fifo_allocations a
  JOIN receipts r ON r.id = a.receipt_id
  GROUP BY a.sale_id
),
expenses AS (
  SELECT
    sale_id,
    SUM(CASE WHEN type = 'commission' THEN amount ELSE 0 END) AS commission,
    SUM(CASE WHEN type = 'logistics'  THEN amount ELSE 0 END) AS logistics,
    SUM(CASE WHEN type = 'ads'        THEN amount ELSE 0 END) AS ads,
    SUM(amount) AS total
  FROM sale_expenses
  GROUP BY sale_id
)
SELECT
  s.id,
  s.sold_on,
  s.product_id,
  s.marketplace,
  s.quantity,
  s.unit_price,
  s.quantity * s.unit_price AS revenue,
  c.cost,
  COALESCE(e.commission, 0) AS commission,
  COALESCE(e.logistics, 0)  AS logistics,
  COALESCE(e.ads, 0)        AS ads,
  COALESCE(e.total, 0)      AS expenses,
  s.quantity * s.unit_price - c.cost - COALESCE(e.total, 0) AS profit
FROM sales s
JOIN costs c ON c.sale_id = s.id
LEFT JOIN expenses e ON e.sale_id = s.id;
