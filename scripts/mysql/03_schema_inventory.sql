-- 库存库：和销售库分开，用来验「当前业务库」切换。MySQL 5.7。
CREATE DATABASE IF NOT EXISTS biz_inventory
  DEFAULT CHARACTER SET utf8mb4
  DEFAULT COLLATE utf8mb4_unicode_ci;

USE biz_inventory;

DROP TABLE IF EXISTS turnover_month;
DROP TABLE IF EXISTS stock;
DROP TABLE IF EXISTS warehouse;

CREATE TABLE warehouse (
  id INT NOT NULL AUTO_INCREMENT COMMENT '仓库ID',
  name VARCHAR(32) NOT NULL COMMENT '仓库名',
  city VARCHAR(32) NOT NULL COMMENT '城市',
  PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='仓库';

CREATE TABLE stock (
  id INT NOT NULL AUTO_INCREMENT COMMENT '主键',
  warehouse_id INT NOT NULL COMMENT '仓库ID',
  sku VARCHAR(32) NOT NULL COMMENT 'SKU，与销售库 product.sku 对应',
  product_name VARCHAR(64) NOT NULL COMMENT '品名',
  qty INT NOT NULL COMMENT '现存量（台）',
  PRIMARY KEY (id),
  UNIQUE KEY uk_wh_sku (warehouse_id, sku),
  CONSTRAINT fk_stock_warehouse FOREIGN KEY (warehouse_id) REFERENCES warehouse (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='库存现存量';

CREATE TABLE turnover_month (
  id INT NOT NULL AUTO_INCREMENT COMMENT '主键',
  sku VARCHAR(32) NOT NULL COMMENT 'SKU',
  product_name VARCHAR(64) NOT NULL COMMENT '品名',
  sale_month CHAR(7) NOT NULL COMMENT '年月 YYYY-MM',
  turnover_days DECIMAL(6, 1) NOT NULL COMMENT '周转天数',
  turnover_times DECIMAL(6, 2) NOT NULL COMMENT '周转次数',
  PRIMARY KEY (id),
  UNIQUE KEY uk_sku_month (sku, sale_month)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='月度库存周转';
