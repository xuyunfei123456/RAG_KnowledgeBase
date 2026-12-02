import { Badge } from "../../basics/Badge/Badge";
import { surfaceTitle } from "@/questionTypes";

/** 五种闭合问题类型。人不能改。 */
export function TypeBadge({ type }: { type: string | null | undefined }) {
  if (!type) return null;
  return <Badge variant="default">{surfaceTitle(type)}</Badge>;
}
