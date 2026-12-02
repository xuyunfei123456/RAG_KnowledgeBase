-- 固定数字对齐 spec 探针：2026-11 讯飞办公本 1280 台第一。
USE biz_sales;

DELETE FROM sales_month;
DELETE FROM product;

INSERT INTO product (id, sku, name, series, list_price, launch_date) VALUES
  (1, 'XF-NOTE-01', '讯飞办公本', '办公本', 2999.00, '2024-03-01'),
  (2, 'XF-LEARN-PRO', '学习机 Pro', '学习机', 4599.00, '2024-08-15'),
  (3, 'XF-FLAGSHIP', '旗舰手机', '旗舰', 6999.00, '2025-09-20');

INSERT INTO sales_month (product_id, sale_month, qty, amount) VALUES
  (1, '2026-10', 1100, 3298900.00),
  (2, '2026-10', 1020, 4690980.00),
  (3, '2026-10', 380, 2659620.00),
  (1, '2026-11', 1280, 3838720.00),
  (2, '2026-11',  960, 4415040.00),
  (3, '2026-11',  420, 2939580.00);
