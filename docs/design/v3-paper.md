---
version: "alpha"
name: "知识库 · 纸质档案"
description: "企业内部桌面知识库。把知识空间当成档案室：暖纸底、墨棕文字、陶土行动色、衬线标题。60-30-10：纸色底 60%，墨与细线 30%，陶土 `#9A3412` 与状态色 10%。结构仍是方案 C，人不能选类型。"

colors:
  primary:
    6: "#9A3412"
    5: "#C2410C"
    7: "#7C2D12"
    1: "#FFF1E6"
  secondary:
    6: "#57534E"
    5: "#78716C"
    7: "#44403C"
    1: "#F5F5F4"
  neutral:
    bg-layout: "#EFE7DC"
    bg-container: "#F7F1E8"
    bg-elevated: "#EBE3D6"
    border: "#D6C7B4"
    divider: "#E6D9C8"
    text-primary: "#3F2A1A"
    text-secondary: "#6B5344"
    text-disabled: "#A38B78"
  status:
    success: { 1: "#EAF6EE", 6: "#2F6F45", 7: "#245837" }
    warning: { 1: "#FFF1E6", 6: "#9A3412", 7: "#7C2D12" }
    error: { 1: "#FCECEC", 6: "#B42318", 7: "#912018" }
    info: { 1: "#EFE7DC", 6: "#57534E", 7: "#3F2A1A" }

typography:
  font-family: "'PingFang SC', 'Source Han Serif SC', 'Songti SC', serif"
  font-family-ui: "'PingFang SC', 'Segoe UI', sans-serif"
  h1: { size: "26px", weight: "600", line-height: "34px" }
  h2: { size: "20px", weight: "600", line-height: "28px" }
  h3: { size: "16px", weight: "600", line-height: "24px" }
  body-md: { size: "14px", weight: "400", line-height: "24px" }
  caption: { size: "12px", weight: "400", line-height: "20px" }

spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "32px"
  xxl: "48px"

rounded:
  sm: "2px"
  md: "8px"
  lg: "12px"
  full: "9999px"

components:
  basics:
    Button:
      description: "陶土填色主按钮，像档案室印章。每屏一个 primary。"
      radius: "rounded.sm"
      sizes:
        sm: { height: "32px" }
        md: { height: "36px", padding: "8px 16px" }
      variants:
        primary:
          bg: "colors.primary.6"
          text: "#F7F1E8"
          hover-bg: "colors.primary.5"
          active-bg: "colors.primary.7"
        secondary:
          bg: "transparent"
          text: "colors.neutral.text-primary"
          border: "colors.neutral.border"
        ghost:
          text: "colors.neutral.text-secondary"
        danger:
          text: "colors.status.error.6"
          border: "colors.status.error.6"
        icon: { size: "32px" }
    Input:
      description: "纸上横线感：浅底 + 暖棕边。焦点陶土。"
      bg: "colors.neutral.bg-container"
      border: "colors.neutral.border"
      focus-border: "colors.primary.6"
      radius: "rounded.sm"
      states:
        error: { border: "colors.status.error.6" }
      variants:
        text: {}
        password: {}
        multiline: { min-height: "64px" }
    Select:
      description: "业务库。纸色菜单。"
      menu-bg: "colors.neutral.bg-container"
      variants:
        field: {}
        inline: {}
    Checkbox:
      description: "确认勾选。"
      checked-bg: "colors.primary.6"
    Card:
      description: "卡片像一张贴在案上的纸，极浅阴影可有可无，优先 1px 暖边。"
      radius: "rounded.md"
      border: "colors.neutral.border"
      variants:
        default: {}
        selected:
          bg: "colors.primary.1"
          border: "colors.primary.6"
        hover: { bg: "colors.neutral.bg-elevated" }
    Overlay:
      description: "抽屉像抽出的档案夹。模态像一张便签压在案上。"
      variants:
        drawer: { width: "460px" }
        modal: { width: "400px" }
    Badge:
      description: "类型像卷宗标签。"
      radius: "rounded.sm"
      variants:
        type:
          bg: "colors.primary.1"
          text: "colors.primary.7"
        ready: { text: "colors.status.success.6" }
        processing: { text: "colors.primary.6" }
        failed: { text: "colors.status.error.6" }
        missing: { text: "colors.neutral.text-secondary" }
    Tooltip:
      description: "悬停全称。"
      bg: "colors.neutral.text-primary"
      text: "colors.neutral.bg-container"
    Skeleton:
      description: "骨架用纸色条，不要冷灰。"
      bg: "colors.neutral.divider"
      variants:
        lookup: {}
        sql: {}
        compare: {}
        thesis: {}
    Divider:
      description: "暖色细线，像纸纹。"
    Table:
      description: "数字右对齐。表头用 caption 墨棕。"
    Tabs:
      description: "文档/图谱。下划线陶土。"

  composites:
    FormField:
      description: "标签用 caption，正文 14/24 便于读条款。"
    EmptyState:
      description: "空档案：简洁线描文件夹插画 + 一句 + 陶土按钮。"
      variants:
        no-space: { cta: "创建知识空间" }
        no-docs: { cta: "上传文档" }
        not-found: { cta: "去上传文档" }
        no-bizdb: {}
    ListRow:
      description: "像目录条目。"
      variants:
        default: {}
        selected:
          bg: "colors.primary.1"
          border: "colors.primary.6"
    TopBar:
      description: "高度 48px，纸色，品牌可用衬线。"
    ColumnHeader:
      description: "「本次：」后接类型。无选择器。"
    EvidenceBlock:
      description: "代表段落更像摘录，左 3px 陶土条。"
      variants:
        sources: { title: "原文依据" }
        paragraphs: { title: "代表段落" }
        data: { title: "数据依据" }
    ConfirmDialog:
      description: "删除确认。"
    WorkSkeleton:
      description: "纸色骨架。"

  business:
    LoginCard:
      description: "登录像一页封面。"
    AccountDrawer:
      description: "开通账号。"
    SpaceList:
      description: "知识空间目录。"
    ConversationList:
      description: "对话卷宗。"
    TypeBadge:
      description: "五种类型。"
      variants:
        lookup: { label: "取证" }
        doc-thesis: { label: "单篇主旨" }
        space-thesis: { label: "空间综合" }
        sql: { label: "纯 SQL" }
        compare: { label: "对比" }
    BizDbPicker:
      description: "当前业务库。"
    AskComposer:
      description: "提问。发送陶土 primary。"
    LookupSurface:
      description: "取证。"
    ThesisSurface:
      description: "主旨。代表段落不标「核心思想所在页」。"
    SqlSurface:
      description: "表 + SQL。"
    CompareSurface:
      description: "两张纸并排 + 下方结论笺。"
    SourceCitation:
      description: "出处。"
    DocList:
      description: "文档。"
    GraphPanel:
      description: "图谱。"
    OriginalDrawer:
      description: "原文。"
    PdfFrame:
      description: "第三方 iframe，不拆。"
---

# 知识库 · 纸质档案

## 1. Overview & Color Palette Strategy
- **60% Dominant**: `#EFE7DC` 铺桌纸 + `#F7F1E8` 栏面，暖、可读、不像实验室仪表盘。
- **30% Secondary**: 墨棕 `#3F2A1A` / `#6B5344` 与 `#D6C7B4` 线。石色 secondary 承担弱按钮。
- **10% Accent**: 陶土 `#9A3412` 只给创建、提问、登录。成功绿压暗，避免霓虹。

## 2. Typography & Rhythm Layout
- 标题可偏宋/思源宋，正文 PingFang，行高 24，方便读条款与主旨。
- 间距仍 8 模度。对比两腿像两张卡片贴在案上，gap 16。

## 3. Interaction Dynamics & Flow Control
- 抽屉像抽出档案。Hover 200ms 到 primary-5。骨架用暖纸条。

## 4. Edge Cases & Adaptation Layout
- 桌面三栏。空状态用线描文件夹，不要 3D 吉祥物。
- 长文件名省略 + Tooltip。

## 5. Do's & Don'ts
- **DO**: 纸、墨、一个陶土章；数字右对齐；代表段落当摘录。
- **DON'T**: 冷蓝大面积；纯黑正文；类型选择器；把 SQL 表做成聊天气泡。
