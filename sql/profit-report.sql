-- Отчёт о прибыли за период: строка на каждую пару товар и площадка.
-- Итоги по товарам, площадкам и компании складываются из этих же строк.
SELECT
  f.product_id      AS productId,
  p.name            AS productName,
  f.marketplace     AS marketplace,
  m.name            AS marketplaceName,
  SUM(f.quantity)   AS quantity,
  SUM(f.revenue)    AS revenue,
  SUM(f.cost)       AS cost,
  SUM(f.commission) AS commission,
  SUM(f.logistics)  AS logistics,
  SUM(f.ads)        AS ads,
  SUM(f.expenses)   AS expenses,
  SUM(f.profit)     AS profit
FROM sale_financials f
JOIN products p     ON p.id = f.product_id
JOIN marketplaces m ON m.code = f.marketplace
WHERE f.sold_on BETWEEN :from AND :to
GROUP BY f.product_id, f.marketplace
ORDER BY profit DESC;
