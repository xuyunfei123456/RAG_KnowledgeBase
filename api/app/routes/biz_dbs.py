from fastapi import APIRouter, Depends

from app.bizdb.catalog import public_list
from app.models import Account
from app.schemas.biz_dbs import BizDbOut
from app.security import current_account

router = APIRouter(prefix="/api/biz-dbs", tags=["业务库"])


@router.get("", response_model=list[BizDbOut])
async def list_biz_dbs(_account: Account = Depends(current_account)):
    return [BizDbOut.model_validate(item) for item in public_list()]
