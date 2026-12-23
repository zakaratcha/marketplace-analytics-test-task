-- Остатки по партиям на конец дня :to.
-- Продажи после этой даты не учитываются, поэтому отчёт верен и для прошлого.
WITH used AS (
  SELECT a.receipt_id, SUM(a.quantity) AS quantity
  FROM fifo_allocations a
  JOIN sales s ON s.id = a.sale_id
  WHERE s.sold_on <= :to
  GROUP BY a.receipt_id
)
SELECT
  r.id          AS receiptId,
  r.product_id  AS productId,
  p.name        AS productName,
  r.received_on AS receivedOn,
  r.quantity    AS received,
  r.quantity - COALESCE(u.quantity, 0) AS remaining,
  r.unit_cost   AS unitCost,
  (r.quantity - COALESCE(u.quantity, 0)) * r.unit_cost AS value
FROM receipts r
JOIN products p ON p.id = r.product_id
LEFT JOIN used u ON u.receipt_id = r.id
WHERE r.received_on <= :to
  AND r.quantity > COALESCE(u.quantity, 0)
ORDER BY p.name, r.received_on, r.id;
