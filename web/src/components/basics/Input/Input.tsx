import type { InputHTMLAttributes } from "react";
import { Input as UiInput } from "@/components/ui/input";

export type InputProps = Omit<InputHTMLAttributes<HTMLInputElement>, "className">;

/** 单行文本输入。错误态是 state，不是另一个组件。 */
export function Input(props: InputProps) {
  return <UiInput {...props} />;
}
