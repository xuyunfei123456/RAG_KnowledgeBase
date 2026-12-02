import { awaitable, parse } from "./client";
import type { BizDb } from "./types";

export function listBizDbs() {
  return parse<BizDb[]>(awaitable("/api/biz-dbs"));
}
