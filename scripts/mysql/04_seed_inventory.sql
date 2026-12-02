-- 库存与周转：问「库存库的周转」时打这一库，不跟知识空间走。
USE biz_inventory;

DELETE FROM turnover_month;
DELETE FROM stock;
DELETE FROM warehouse;

INSERT INTO warehouse (id, name, city) VALUES
  (1, '上海仓', '上海'),
  (2, '成都仓', '成都');

INSERT INTO stock (warehouse_id, sku, product_name, qty) VALUES
  (1, 'XF-NOTE-01', '讯飞办公本', 420),
  (1, 'XF-LEARN-PRO', '学习机 Pro', 180),
  (1, 'XF-FLAGSHIP', '旗舰手机', 90),
  (2, 'XF-NOTE-01', '讯飞办公本', 260),
  (2, 'XF-LEARN-PRO', '学习机 Pro', 110),
  (2, 'XF-FLAGSHIP', '旗舰手机', 40);

INSERT INTO turnover_month (sku, product_name, sale_month, turnover_days, turnover_times) VALUES
  ('XF-NOTE-01', '讯飞办公本', '2026-11', 18.0, 1.67),
  ('XF-LEARN-PRO', '学习机 Pro', '2026-11', 25.0, 1.20),
  ('XF-FLAGSHIP', '旗舰手机', '2026-11', 42.0, 0.71),
  ('XF-NOTE-01', '讯飞办公本', '2026-10', 21.0, 1.43),
  ('XF-LEARN-PRO', '学习机 Pro', '2026-10', 23.0, 1.30),
  ('XF-FLAGSHIP', '旗舰手机', '2026-10', 48.0, 0.62);
