import { FormEvent, useState } from "react";
import * as api from "@/api";
import { LoginCard } from "@/components/business/LoginCard/LoginCard";

export function LoginPage({ onLogin }: { onLogin: (a: api.Account) => void }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (pending) return;
    setError("");
    setPending(true);
    try {
      onLogin(await api.login(username, password));
    } catch (err) {
      setError(err instanceof Error ? err.message : "登录失败");
      setPending(false);
    }
  }

  return (
    <div className="flex h-full flex-col bg-neutral-bg-layout">
      <header className="flex h-12 items-center justify-between border-b border-neutral-divider bg-neutral-bg-layout px-md">
        <span className="font-semibold text-neutral-text-primary">知识库</span>
      </header>
      <LoginCard
        username={username}
        password={password}
        pending={pending}
        error={error}
        onUsername={setUsername}
        onPassword={setPassword}
        onSubmit={submit}
      />
    </div>
  );
}
