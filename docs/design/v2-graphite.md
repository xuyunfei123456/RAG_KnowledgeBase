---
version: "alpha"
name: "知识库 · 石墨密铺"
description: "企业内部桌面知识库。把工作台当成专业工具而非产品橱窗：暖灰底、近墨行动色、小圆角、信息更密。60-30-10：暖石墨底噪 60%，石色文字与 1px 线 30%，焦糖橙与状态色 10%。结构仍是方案 C 三栏，人不能选类型。"

colors:
  primary:
    6: "#1C1917"
    5: "#292524"
    7: "#0C0A09"
    1: "#E7E5E4"
  secondary:
    6: "#C2410C"
    5: "#EA580C"
    7: "#9A3412"
    1: "#FFF7ED"
  neutral:
    bg-layout: "#E7E5E4"
    bg-container: "#F5F5F4"
    bg-elevated: "#EFEFEF"
    border: "#D6D3D1"
    divider: "#E7E5E4"
    text-primary: "#1C1917"
    text-secondary: "#57534E"
    text-disabled: "#A8A29E"
  status:
    success: { 1: "#ECFDF3", 6: "#15803D", 7: "#166534" }
    warning: { 1: "#FFF7ED", 6: "#C2410C", 7: "#9A3412" }
    error: { 1: "#FEF2F2", 6: "#B91C1C", 7: "#991B1B" }
    info: { 1: "#F5F5F4", 6: "#44403C", 7: "#1C1917" }

typography:
  font-family: "'IBM Plex Sans', 'PingFang SC', 'Segoe UI', sans-serif"
  h1: { size: "24px", weight: "600", line-height: "32px" }
  h2: { size: "18px", weight: "600", line-height: "26px" }
  h3: { size: "15px", weight: "600", line-height: "22px" }
  body-md: { size: "13px", weight: "400", line-height: "20px" }
  caption: { size: "11px", weight: "400", line-height: "16px" }

spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "32px"
  xxl: "48px"

rounded:
  sm: "4px"
  md: "6px"
  lg: "8px"
  full: "9999px"

components:
  basics:
    Button:
      description: "填色主按钮为近墨，不是彩色大块。每屏一个 primary。"
      radius: "rounded.sm"
      sizes:
        sm: { padding: "4px 8px", height: "28px" }
        md: { padding: "6px 12px", height: "32px" }
      variants:
        primary:
          bg: "colors.primary.6"
          text: "#F5F5F4"
          hover-bg: "colors.primary.5"
          active-bg: "colors.primary.7"
        secondary:
          bg: "transparent"
          text: "colors.neutral.text-primary"
          border: "colors.neutral.border"
        ghost:
          bg: "transparent"
          text: "colors.neutral.text-secondary"
        danger:
          text: "colors.status.error.6"
          border: "colors.status.error.6"
        icon: { size: "28px" }
    Input:
      description: "单行。边框偏硬，焦点用焦糖橙 secondary 而不是大蓝条。"
      border: "colors.neutral.border"
      focus-border: "colors.secondary.6"
      radius: "rounded.sm"
      states:
        error: { border: "colors.status.error.6" }
      variants:
        text: {}
        password: {}
        multiline: { min-height: "56px" }
    Select:
      description: "顶栏业务库。收起态与 Input 同高同半径。"
      variants:
        field: {}
        inline: {}
    Checkbox:
      description: "确认框勾选。"
      checked-bg: "colors.secondary.6"
    Card:
      description: "密铺容器。选中用 3px 左边条 + 浅底，不整块高饱和填充。"
      radius: "rounded.sm"
      variants:
        default: {}
        selected:
          bg: "colors.primary.1"
          edge: "colors.secondary.6 3px left"
        hover: { bg: "colors.neutral.bg-elevated" }
    Overlay:
      description: "抽屉更窄（400px），模态更紧。密铺时浮层也不宜过大。"
      variants:
        drawer: { width: "400px" }
        modal: { width: "360px", radius: "rounded.md" }
    Badge:
      description: "类型徽标用焦糖浅底，状态用文字色。"
      radius: "rounded.sm"
      variants:
        type:
          bg: "colors.secondary.1"
          text: "colors.secondary.7"
        ready: { text: "colors.status.success.6" }
        processing: { text: "colors.secondary.6" }
        failed: { text: "colors.status.error.6" }
        missing: { text: "colors.neutral.text-secondary" }
    Tooltip:
      description: "悬停全称。"
      bg: "colors.primary.6"
      text: "#F5F5F4"
    Skeleton:
      description: "窄条骨架，贴合密铺节奏。"
      variants:
        lookup: {}
        sql: {}
        compare: {}
        thesis: {}
    Divider:
      description: "1px，#E7E5E4。"
    Table:
      description: "紧凑行高 32px。数字右对齐。"
    Tabs:
      description: "文档/图谱。下划线 2px secondary。"

  composites:
    FormField:
      description: "标签 12px secondary，控件 13px。"
    EmptyState:
      description: "短文案 + 一个墨色按钮。插画用直角几何，不要圆润吉祥物。"
      variants:
        no-space: { cta: "创建知识空间" }
        no-docs: { cta: "上传文档" }
        not-found: { cta: "去上传文档" }
        no-bizdb: {}
    ListRow:
      description: "行高更矮。选中左边条。"
      variants:
        default: {}
        selected: { edge: "3px secondary" }
    TopBar:
      description: "高度 40px。品牌字重 600。业务库在右侧功能区之前。"
    ColumnHeader:
      description: "「本次：对比」等宽短名。无选择器。"
    EvidenceBlock:
      description: "等宽 12px 展示 SQL；代表段落用 13px。"
      variants:
        sources: { title: "原文依据" }
        paragraphs: { title: "代表段落" }
        data: { title: "数据依据" }
    ConfirmDialog:
      description: "删除确认。主按钮用 danger 描边，不把墨色 primary 用在破坏上。"
    WorkSkeleton:
      description: "密铺骨架。"

  business:
    LoginCard:
      description: "登录卡靠左上，不像营销居中海报。"
    AccountDrawer:
      description: "开通账号。"
    SpaceList:
      description: "空间列表。"
    ConversationList:
      description: "对话列表 + 类型 caption。"
    TypeBadge:
      description: "五种类型短名。"
      variants:
        lookup: { label: "取证" }
        doc-thesis: { label: "单篇主旨" }
        space-thesis: { label: "空间综合" }
        sql: { label: "纯 SQL" }
        compare: { label: "对比" }
    BizDbPicker:
      description: "当前业务库。"
    AskComposer:
      description: "底栏提问。发送是墨色 primary。"
    LookupSurface:
      description: "取证。"
    ThesisSurface:
      description: "主旨 + 代表段落。"
    SqlSurface:
      description: "表 + 数据依据。"
    CompareSurface:
      description: "两腿网格 gap 8px，结论顶部分割。"
    SourceCitation:
      description: "来源行。"
    DocList:
      description: "文档。"
    GraphPanel:
      description: "图谱。"
    OriginalDrawer:
      description: "原文抽屉。"
    PdfFrame:
      description: "第三方 iframe 原文，不拆。"
---

# 知识库 · 石墨密铺

## 1. Overview & Color Palette Strategy
- **60% Dominant**: `#E7E5E4` 暖灰工作台底 + `#F5F5F4` 栏面，像工具间而不是展厅。
- **30% Secondary**: 石色文字 `#57534E` 与细边框。焦糖 `#C2410C` 只作选中边条、类型徽标、焦点环。
- **10% Accent**: 近墨 `#1C1917` 填色按钮是真正的 CTA。红只用于失败与删除。

## 2. Typography & Rhythm Layout
- IBM Plex Sans + PingFang，13px 正文、11px caption，行高 20。比 Mac 版更密一档。
- 栏宽可略窄，列表行高 36–40px。数字右对齐。

## 3. Interaction Dynamics & Flow Control
- 抽屉 400px。Hover 120ms。骨架贴合密铺，不要大块圆角占位。
- 选中用左边条，避免整块高亮造成「广告块」。

## 4. Edge Cases & Adaptation Layout
- 仍是桌面三栏。空状态短、狠、一个按钮。
- 超长名省略 + Tooltip。

## 5. Do's & Don'ts
- **DO**: 密、硬、少蓝；一个墨色 CTA；缺腿用灰字而不是大红叉。
- **DON'T**: 大圆角玻璃拟态；彩色填充大按钮超过一个；类型选择器。
