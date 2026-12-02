export const LOOKUP = "局部取证";
export const DOC_THESIS = "单篇主旨";
export const SPACE_THESIS = "空间综合";
export const SQL = "纯 SQL";
export const COMPARE = "库表×知识库对比";

const SURFACE_TITLE: Record<string, string> = {
  [LOOKUP]: "取证",
  [DOC_THESIS]: "单篇主旨",
  [SPACE_THESIS]: "空间综合",
  [SQL]: "纯 SQL",
  [COMPARE]: "对比",
};

export function surfaceTitle(label: string | null | undefined): string {
  if (!label) return "问答";
  return SURFACE_TITLE[label] ?? label;
}
