import type { FormEvent } from "react";
import { Button } from "../../basics/Button/Button";
import { Input } from "../../basics/Input/Input";

export interface LoginCardProps {
  username: string;
  password: string;
  pending: boolean;
  error: string;
  onUsername: (value: string) => void;
  onPassword: (value: string) => void;
  onSubmit: (e: FormEvent) => void;
}

/** 登录表单。懂「账号登录」这件事，不自己取数。 */
export function LoginCard({
  username,
  password,
  pending,
  error,
  onUsername,
  onPassword,
  onSubmit,
}: LoginCardProps) {
  return (
    <form className="mx-auto mt-20 flex w-[360px] flex-col gap-md" onSubmit={onSubmit}>
      <h1 className="m-0 text-[22px] font-semibold leading-7 text-neutral-text-primary">登录</h1>
      <label className="flex flex-col gap-sm text-sm text-neutral-text-primary">
        用户名
        <Input
          value={username}
          onChange={(e) => onUsername(e.target.value)}
          autoComplete="username"
          disabled={pending}
        />
      </label>
      <label className="flex flex-col gap-sm text-sm text-neutral-text-primary">
        密码
        <Input
          type="password"
          value={password}
          onChange={(e) => onPassword(e.target.value)}
          autoComplete="current-password"
          disabled={pending}
        />
      </label>
      {error ? <p className="m-0 text-sm text-status-error-6">{error}</p> : null}
      <Button type="submit" variant="primary" disabled={pending}>
        {pending ? "登录中" : "登录"}
      </Button>
      <p className="m-0 text-[13px] text-neutral-text-secondary">没有注册。账号由引导账号开通。</p>
    </form>
  );
}
