-- 销售库：给纯 SQL / 对比题用。MySQL 5.7。
CREATE DATABASE IF NOT EXISTS biz_sales
  DEFAULT CHARACTER SET utf8mb4
  DEFAULT COLLATE utf8mb4_unicode_ci;

USE biz_sales;

DROP TABLE IF EXISTS sales_month;
DROP TABLE IF EXISTS product;

CREATE TABLE product (
  id INT NOT NULL AUTO_INCREMENT COMMENT '产品ID',
  sku VARCHAR(32) NOT NULL COMMENT 'SKU',
  name VARCHAR(64) NOT NULL COMMENT '品名',
  series VARCHAR(32) NOT NULL COMMENT '系列：办公本 / 学习机 / 旗舰',
  list_price DECIMAL(10, 2) NOT NULL COMMENT '标价（元）',
  launch_date DATE DEFAULT NULL COMMENT '上市日期',
  PRIMARY KEY (id),
  UNIQUE KEY uk_product_sku (sku)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='产品';

CREATE TABLE sales_month (
  id INT NOT NULL AUTO_INCREMENT COMMENT '主键',
  product_id INT NOT NULL COMMENT '产品ID',
  sale_month CHAR(7) NOT NULL COMMENT '年月 YYYY-MM',
  qty INT NOT NULL COMMENT '销量（台）',
  amount DECIMAL(12, 2) NOT NULL COMMENT '销售额（元）',
  PRIMARY KEY (id),
  UNIQUE KEY uk_product_month (product_id, sale_month),
  KEY idx_sale_month (sale_month),
  CONSTRAINT fk_sales_product FOREIGN KEY (product_id) REFERENCES product (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='月度销量';
