-- 对齐 spec 探针的只读查询。在 MySQL 5.7 上执行，不用 WITH。

SELECT 'sales.last_month_top' AS probe;
SELECT p.name AS product_name, s.qty, s.amount
FROM biz_sales.sales_month s
JOIN biz_sales.product p ON p.id = s.product_id
WHERE s.sale_month = DATE_FORMAT(DATE_SUB(CURDATE(), INTERVAL 1 MONTH), '%Y-%m')
ORDER BY s.qty DESC
LIMIT 1;

SELECT 'sales.last_month_all' AS probe;
SELECT p.name AS product_name, p.series, s.qty, s.amount
FROM biz_sales.sales_month s
JOIN biz_sales.product p ON p.id = s.product_id
WHERE s.sale_month = '2026-11'
ORDER BY s.qty DESC;

SELECT 'inventory.turnover_nov' AS probe;
SELECT product_name, turnover_days, turnover_times
FROM biz_inventory.turnover_month
WHERE sale_month = '2026-11'
ORDER BY turnover_days ASC;

SELECT 'inventory.stock_total' AS probe;
SELECT product_name, SUM(qty) AS qty
FROM biz_inventory.stock
GROUP BY product_name
ORDER BY qty DESC;
