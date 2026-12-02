# 分流器用 semantic-router，产品层按标签分发

提问要判成五种闭合问题类型。自训分类器维护成本高，和现有 embedding 重复。semantic-router（aurelio-labs）用例句加向量相似度打标签，低置信再用现有生成模型做一次结构化五选一。产品 FastAPI 只按标签分发到引擎，不把 semantic-router 当产品 API，也不用自由 Planner。Encoder 走已经配置的 OpenAI 兼容 embedding，不另开密钥。
