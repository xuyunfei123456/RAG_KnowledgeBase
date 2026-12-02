# 已登记业务库。连接串只来自环境变量，不进页面。
from app.bizdb.protocol import BizDatabase
from app.config import settings

SALES_ID = "sales"
SALES_NAME = "销售库"
INVENTORY_ID = "inventory"
INVENTORY_NAME = "库存库"


def list_registered() -> list[BizDatabase]:
    items: list[BizDatabase] = []
    sales = settings.biz_sales_url.strip()
    if sales:
        items.append(BizDatabase(id=SALES_ID, name=SALES_NAME, url=sales))
    inventory = settings.biz_inventory_url.strip()
    if inventory:
        items.append(BizDatabase(id=INVENTORY_ID, name=INVENTORY_NAME, url=inventory))
    return items


def public_list() -> list[dict[str, str]]:
    return [{"id": db.id, "name": db.name} for db in list_registered()]
