---
version: "alpha"
name: "知识库 · Mac 玻璃工作台"
description: "企业内部桌面知识库。视觉参考 Apple Mac 产品页：大留白、浅银底、细分割、系统蓝作唯一行动色。60-30-10：中性银白底噪占 60%，石墨文字与细线构成 30% 骨架，#0071E3 与状态色严格压在 10%。桌面三栏工作台，分支任务用抽屉，人不能选问题类型。"

colors:
  primary:
    6: "#0071E3"
    5: "#147CE5"
    7: "#0058B0"
    1: "#E8F1FC"
  secondary:
    6: "#5E5CE6"
    5: "#6E6CFF"
    7: "#4B48C9"
    1: "#EEEDFE"
  neutral:
    bg-layout: "#F5F5F7"
    bg-container: "#FBFBFD"
    bg-elevated: "#F7F7F9"
    border: "#D2D2D7"
    divider: "#E8E8ED"
    text-primary: "#1D1D1F"
    text-secondary: "#6E6E73"
    text-disabled: "#86868B"
  status:
    success: { 1: "#E8F8EF", 6: "#248A3D", 7: "#1D6E31" }
    warning: { 1: "#FFF4E5", 6: "#C93400", 7: "#A12A00" }
    error: { 1: "#FDECEC", 6: "#D70015", 7: "#B80012" }
    info: { 1: "#E8F1FC", 6: "#0071E3", 7: "#0058B0" }

typography:
  font-family: "-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'PingFang SC', 'Segoe UI', sans-serif"
  h1: { size: "28px", weight: "600", line-height: "36px" }
  h2: { size: "22px", weight: "600", line-height: "28px" }
  h3: { size: "17px", weight: "600", line-height: "24px" }
  body-md: { size: "14px", weight: "400", line-height: "22px" }
  caption: { size: "12px", weight: "400", line-height: "18px" }

spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "32px"
  xxl: "48px"

rounded:
  sm: "8px"
  md: "12px"
  lg: "20px"
  full: "9999px"

components:
  basics:
    Button:
      description: "最小可点击单元。每屏最多一个 primary。"
      radius: "rounded.sm"
      sizes:
        sm: { padding: "spacing.xs spacing.sm", height: "32px" }
        md: { padding: "6px 16px", height: "36px" }
      states:
        disabled: { opacity: "0.4" }
      variants:
        primary:
          bg: "colors.primary.6"
          text: "#F5F5F7"
          hover-bg: "colors.primary.5"
          active-bg: "colors.primary.7"
        secondary:
          bg: "transparent"
          text: "colors.neutral.text-primary"
          border: "colors.neutral.border"
          hover-bg: "colors.primary.1"
        ghost:
          bg: "transparent"
          text: "colors.neutral.text-secondary"
          hover-bg: "colors.neutral.bg-elevated"
        danger:
          bg: "transparent"
          text: "colors.status.error.6"
          border: "colors.status.error.6"
          hover-bg: "colors.status.error.1"
        icon:
          bg: "transparent"
          size: "32px"
    Input:
      description: "单行文本。错误是 state，不是另一个组件。"
      bg: "colors.neutral.bg-container"
      border: "colors.neutral.border"
      radius: "rounded.sm"
      placeholder: "colors.neutral.text-disabled"
      focus-border: "colors.primary.6"
      states:
        error:
          border: "colors.status.error.6"
      variants:
        text: { desc: "用户名、空间名" }
        password: { desc: "密码掩码" }
        search: { desc: "可选检索，本产品暂未用" }
        multiline:
          desc: "提问框。最小 2 行，Enter 发送，Shift+Enter 换行。"
          min-height: "64px"
    Select:
      description: "下拉。顶栏当前业务库用它。"
      border: "colors.neutral.border"
      radius: "rounded.sm"
      menu-bg: "colors.neutral.bg-container"
      item-selected-bg: "colors.primary.1"
      variants:
        field: { desc: "表单内，与 Input 同高" }
        inline: { desc: "顶栏筛选，弱边框" }
    Checkbox:
      description: "勾选。文档列表「选中」走按钮变体，不拆新组件；本组件留给确认框。"
      checked-bg: "colors.primary.6"
    Card:
      description: "通用容器。列表项、证据卡、对比腿的底盘。"
      bg: "colors.neutral.bg-container"
      radius: "rounded.md"
      border: "colors.neutral.border"
      padding: "spacing.md"
      variants:
        default: { desc: "常态" }
        selected:
          bg: "colors.primary.1"
          border: "colors.primary.6"
        hover: { bg: "colors.neutral.bg-elevated" }
    Overlay:
      description: "浮层。文档/原文/开通账号走抽屉；删除确认走模态。点遮罩不关表单抽屉。"
      scrim: "rgba(29,29,31,0.32)"
      variants:
        drawer:
          desc: "从工作面右侧滑入，盖住主区，不新开页。"
          width: "480px"
          radius: "rounded.lg 左上左下"
        modal:
          desc: "居中确认。删空间、删对话、删文档。"
          radius: "rounded.md"
          width: "420px"
    Badge:
      description: "状态与类型徽标。描边或浅底，不抢 Primary。"
      radius: "rounded.full"
      variants:
        type:
          desc: "问题类型：取证 / 单篇主旨 / 空间综合 / 纯 SQL / 对比"
          bg: "colors.primary.1"
          text: "colors.primary.7"
        ready: { text: "colors.status.success.6" }
        processing: { text: "colors.primary.6" }
        failed: { text: "colors.status.error.6" }
        missing:
          desc: "对比缺腿"
          bg: "colors.neutral.bg-elevated"
          text: "colors.neutral.text-secondary"
    Tooltip:
      description: "悬停全称。超长文件名、对话标题必须用。"
      bg: "colors.neutral.text-primary"
      text: "colors.neutral.bg-container"
      radius: "rounded.sm"
    Skeleton:
      description: "加载占位。形态必须像对应工作面，禁止单独转圈。"
      bg: "colors.neutral.divider"
      radius: "rounded.sm"
      variants:
        lookup: { desc: "单栏答案+依据条" }
        sql: { desc: "表头+三行+代码块" }
        compare: { desc: "左右两卡+结论条" }
        thesis: { desc: "段落+代表段落列表" }
    Divider:
      description: "1px 分割。栏与栏、腿与结论。"
      color: "colors.neutral.divider"
    Table:
      description: "纯 SQL 结果表。数字列右对齐、tabular-nums。"
      header-text: "colors.neutral.text-secondary"
      border: "colors.neutral.divider"
      number-align: "right"
    Tabs:
      description: "文档抽屉内「文档 / 图谱」。不是问题类型选择器。"
      active-text: "colors.neutral.text-primary"
      active-border: "colors.primary.6"
      inactive-text: "colors.neutral.text-secondary"

  composites:
    FormField:
      description: "标签+控件。标签在上、左对齐（桌面登录卡）；数字表内标签仍左、数字右。"
    EmptyState:
      description: "空区插画+一句说明+一个引导按钮。无空间、无对话、无文档、未找到。"
      variants:
        no-space: { cta: "创建知识空间" }
        no-docs: { cta: "上传文档" }
        not-found: { cta: "去上传文档" }
        no-bizdb: { desc: "不能查库的说明，不是「知识库中未找到」" }
    ListRow:
      description: "左主按钮+右删除。知识空间行、对话行、文档行共用，用 selected 变体。"
      variants:
        default: {}
        selected:
          bg: "colors.primary.1"
          border: "colors.primary.6"
    TopBar:
      description: "桌面顶栏：品牌、当前业务库、开通账号、用户、退出。高度 48px，背景 bg-layout。"
    ColumnHeader:
      description: "三栏标题条。工作面标题固定「本次：」+ 类型短名，无人可点改判。"
    EvidenceBlock:
      description: "依据容器。标题随工作面变，不拆三个组件。"
      variants:
        sources: { title: "原文依据" }
        paragraphs: { title: "代表段落" }
        data: { title: "数据依据" }
    ConfirmDialog:
      description: "Overlay.modal + 文案 + 取消/删除。破坏性必须二次确认。"
    WorkSkeleton:
      description: "把 Skeleton 变体铺进主区，保持三栏外壳。"

  business:
    LoginCard:
      description: "登录。无注册。引导账号开通。"
    AccountDrawer:
      description: "开通账号抽屉。"
    SpaceList:
      description: "当前知识空间列表。创建、选中、删除。"
    ConversationList:
      description: "当前空间对话。显示最近一问类型；删除后若是当前条则回新对话。"
    TypeBadge:
      description: "对话列表与工作面标题上的本次问题类型。五种闭合标签，人不能改。"
      variants:
        lookup: { label: "取证" }
        doc-thesis: { label: "单篇主旨" }
        space-thesis: { label: "空间综合" }
        sql: { label: "纯 SQL" }
        compare: { label: "对比" }
    BizDbPicker:
      description: "顶栏当前业务库。仅登记库名；一库不出现；无连接串输入。"
    AskComposer:
      description: "主区底部提问。无类型选择器。发送是本屏唯一 primary。"
    LookupSurface:
      description: "取证工作面：聊天气泡 + 原文依据（文件名、页、片段）。"
    ThesisSurface:
      description: "主旨工作面：答案 + 代表段落。不把页码当核心思想所在页。"
    SqlSurface:
      description: "纯 SQL 工作面：短答案 + 结果表 + 数据依据。不是聊天气泡。"
    CompareSurface:
      description: "对比工作面：左右两腿 + 下方结论。缺腿用 Badge.missing。"
    SourceCitation:
      description: "来源条目。可点则开 OriginalDrawer；已删除显示「原文已删除」。"
    DocList:
      description: "文档列表。上传/替换/删除/选中/打开原文。选中只影响主旨绑定。"
    GraphPanel:
      description: "当前空间图谱浏览。第三方图谱渲染不拆开。"
    OriginalDrawer:
      description: "原文 iframe。盖在工作面上，尽量落到页锚点。"
    PdfFrame:
      description: "第三方：浏览器 iframe 打开原文 PDF/文档，不拆成自研阅读器。"
---

# 知识库 · Mac 玻璃工作台

## 1. Overview & Color Palette Strategy
- **60% Dominant**: 页面由 `#F5F5F7` 大背景与 `#FBFBFD` 栏/卡片构成，接近 Apple 产品页的浅银。中性里只混约 3% 的系统蓝。
- **30% Secondary**: `#1D1D1F` / `#6E6E73` 文字层级与 `#D2D2D7` 细线搭结构。次要色 `#5E5CE6` 只用于类型徽标的冷色点缀，不与主按钮抢。
- **10% Accent**: `#0071E3` 只给「提问 / 创建 / 登录」。状态红绿严格用于失败、已就绪、缺腿，面积 < 5%。

## 2. Typography & Rhythm Layout
- 系统字体栈（SF Pro / PingFang SC），字重以 400/600 为主，避免纯黑。
- 间距只用 4/8/16/24/32/48。栏内关联更近（8），栏与栏用分割线而非厚阴影。
- SQL 数字列、销量、台数右对齐。

## 3. Interaction Dynamics & Flow Control
- 足不出户：文档、原文、开通账号一律抽屉；删除用模态。
- Hover 200ms 过渡到 primary-5 / primary-1。加载用对应工作面骨架，不用转圈。
- 同一对话换问题类型时只换主区结构，左右两栏不动。

## 4. Edge Cases & Adaptation Layout
- 桌面网页：左栏 220、中栏 240、主区 flex。不做 H5。
- 文件名、对话标题单行省略 + Tooltip。
- 空状态必须有插画级简洁图形（细线几何，不是灰色叉）+ 一句引导 + 一个按钮。

## 5. Do's & Don'ts
- **DO**: 大留白、细线、一个蓝 CTA；数字右对齐；类型写在「本次：」后面。
- **DON'T**: 纯黑纯白大面积；不要类型选择器；不要第四栏常驻文档；不要把对比做成单栏气泡。
