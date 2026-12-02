# 纯 SQL 用 Vanna 生成语句，产品层只读执行

数字和名单要打业务库，不能走文档 mix。Vanna 负责 Text-to-SQL；产品 FastAPI 自己检查只读、自己执行、自己做数据依据。不用 Vanna 的 Agent、不用它的 FastAPI/Flask 宿主，也不在页面上填连接串。连接只从环境变量登记。生成结果不是 SELECT / WITH 开头的，一律不执行。
