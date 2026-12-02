# 每个已登记业务库的 DDL、说明和例句。只喂给 Vanna，不进页面。
from app.bizdb.catalog import INVENTORY_ID, SALES_ID

SALES_DDL = [
    """
CREATE TABLE product (
  id INT NOT NULL AUTO_INCREMENT COMMENT '产品ID',
  sku VARCHAR(32) NOT NULL COMMENT 'SKU',
  name VARCHAR(64) NOT NULL COMMENT '品名',
  series VARCHAR(32) NOT NULL COMMENT '系列：办公本 / 学习机 / 旗舰',
  list_price DECIMAL(10, 2) NOT NULL COMMENT '标价（元）',
  launch_date DATE DEFAULT NULL COMMENT '上市日期',
  PRIMARY KEY (id),
  UNIQUE KEY uk_product_sku (sku)
) ENGINE=InnoDB COMMENT='产品'
""",
    """
CREATE TABLE sales_month (
  id INT NOT NULL AUTO_INCREMENT COMMENT '主键',
  product_id INT NOT NULL COMMENT '产品ID',
  sale_month CHAR(7) NOT NULL COMMENT '年月 YYYY-MM',
  qty INT NOT NULL COMMENT '销量（台）',
  amount DECIMAL(12, 2) NOT NULL COMMENT '销售额（元）',
  PRIMARY KEY (id),
  UNIQUE KEY uk_product_month (product_id, sale_month),
  CONSTRAINT fk_sales_product FOREIGN KEY (product_id) REFERENCES product (id)
) ENGINE=InnoDB COMMENT='月度销量'
""",
]

INVENTORY_DDL = [
    """
CREATE TABLE warehouse (
  id INT NOT NULL AUTO_INCREMENT COMMENT '仓库ID',
  name VARCHAR(32) NOT NULL COMMENT '仓库名',
  city VARCHAR(32) NOT NULL COMMENT '城市',
  PRIMARY KEY (id)
) ENGINE=InnoDB COMMENT='仓库'
""",
    """
CREATE TABLE stock (
  id INT NOT NULL AUTO_INCREMENT COMMENT '主键',
  warehouse_id INT NOT NULL COMMENT '仓库ID',
  sku VARCHAR(32) NOT NULL COMMENT 'SKU，与销售库 product.sku 对应',
  product_name VARCHAR(64) NOT NULL COMMENT '品名',
  qty INT NOT NULL COMMENT '现存量（台）',
  PRIMARY KEY (id),
  UNIQUE KEY uk_wh_sku (warehouse_id, sku),
  CONSTRAINT fk_stock_warehouse FOREIGN KEY (warehouse_id) REFERENCES warehouse (id)
) ENGINE=InnoDB COMMENT='库存现存量'
""",
    """
CREATE TABLE turnover_month (
  id INT NOT NULL AUTO_INCREMENT COMMENT '主键',
  sku VARCHAR(32) NOT NULL COMMENT 'SKU',
  product_name VARCHAR(64) NOT NULL COMMENT '品名',
  sale_month CHAR(7) NOT NULL COMMENT '年月 YYYY-MM',
  turnover_days DECIMAL(6, 1) NOT NULL COMMENT '周转天数',
  turnover_times DECIMAL(6, 2) NOT NULL COMMENT '周转次数',
  PRIMARY KEY (id)
) ENGINE=InnoDB COMMENT='月度库存周转'
""",
]

SALES_DOCS = [
    "这是 MySQL 5.7 销售库。只读。不要用 WITH/CTE。上个月指 sales_month 里最大的 sale_month。",
    "品名在 product.name。销量在 sales_month.qty，销售额在 sales_month.amount。",
    "问销量第一的产品时，按指定月份的 qty 降序取第一名，返回品名。",
]

INVENTORY_DOCS = [
    "这是 MySQL 5.7 库存库。只读。不要用 WITH/CTE。周转在 turnover_month。上个月指该表最大的 sale_month。",
    "现存量在 stock.qty，仓库在 warehouse.name。",
    "问周转时查 turnover_month 的 turnover_days 和 turnover_times，不要查销售库。",
]

SALES_EXAMPLES = [
    (
        "上个月销量第一的产品是什么？",
        """
SELECT p.name
FROM sales_month s
JOIN product p ON p.id = s.product_id
WHERE s.sale_month = (SELECT MAX(sale_month) FROM sales_month)
ORDER BY s.qty DESC
LIMIT 1
""",
    ),
    (
        "讯飞办公本卖了多少台？",
        """
SELECT p.name, SUM(s.qty) AS qty
FROM sales_month s
JOIN product p ON p.id = s.product_id
WHERE p.name = '讯飞办公本'
GROUP BY p.name
""",
    ),
    (
        "列出销量前三的产品",
        """
SELECT p.name, SUM(s.qty) AS qty
FROM sales_month s
JOIN product p ON p.id = s.product_id
GROUP BY p.name
ORDER BY qty DESC
LIMIT 3
""",
    ),
]

INVENTORY_EXAMPLES = [
    (
        "库存库的周转是多少？",
        """
SELECT product_name, sale_month, turnover_days, turnover_times
FROM turnover_month
WHERE sale_month = (SELECT MAX(sale_month) FROM turnover_month)
""",
    ),
    (
        "各仓库现存量分别是多少？",
        """
SELECT w.name AS warehouse, s.product_name, s.qty
FROM stock s
JOIN warehouse w ON w.id = s.warehouse_id
ORDER BY w.id, s.sku
""",
    ),
]

TRAINING: dict[str, dict] = {
    SALES_ID: {"ddl": SALES_DDL, "docs": SALES_DOCS, "examples": SALES_EXAMPLES},
    INVENTORY_ID: {"ddl": INVENTORY_DDL, "docs": INVENTORY_DOCS, "examples": INVENTORY_EXAMPLES},
}
