# Vanna 只负责生成 SQL。执行和只读检查在 bizdb。
from openai import OpenAI
from vanna.legacy.chromadb.chromadb_vector import ChromaDB_VectorStore
from vanna.legacy.openai.openai_chat import OpenAI_Chat

from app.config import REPO_ROOT, settings
from app.sqlgen.training import TRAINING


class ProductVanna(ChromaDB_VectorStore, OpenAI_Chat):
    def __init__(self, *, path: str, client: OpenAI, model: str):
        chroma_cfg = {"path": path, "client": "persistent"}
        chat_cfg = {"model": model, "temperature": 0, "dialect": "MySQL", "language": "Chinese"}
        ChromaDB_VectorStore.__init__(self, config=chroma_cfg)
        OpenAI_Chat.__init__(self, client=client, config=chat_cfg)
        self.dialect = "MySQL"
        self.language = "Chinese"


_instances: dict[str, ProductVanna] = {}


def _train(vn: ProductVanna, db_id: str) -> None:
    if vn.ddl_collection.count() > 0:
        return
    pack = TRAINING[db_id]
    for ddl in pack["ddl"]:
        vn.train(ddl=ddl.strip())
    for doc in pack["docs"]:
        vn.train(documentation=doc)
    for question, sql in pack["examples"]:
        vn.train(question=question, sql=sql.strip())


def get_vanna(db_id: str) -> ProductVanna:
    existing = _instances.get(db_id)
    if existing is not None:
        return existing
    missing = settings.missing_model_config()
    if missing:
        raise RuntimeError(missing)
    path = str(REPO_ROOT / "data" / "vanna" / db_id)
    client = OpenAI(api_key=settings.llm_api_key, base_url=settings.llm_base_url)
    vn = ProductVanna(path=path, client=client, model=settings.llm_model)
    _train(vn, db_id)
    _instances[db_id] = vn
    return vn
