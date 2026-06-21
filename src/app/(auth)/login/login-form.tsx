"use client";
import { useActionState } from "react";
import { signIn, type AuthState } from "../actions";

const fieldCls = "w-full rounded-[10px] border border-[#ddccb4] bg-surface px-3.5 py-3 text-[15px] text-ink placeholder:text-[#c3b6a2] focus:outline-none focus:ring-2 focus:ring-primary";

export function LoginForm() {
  const [state, action, pending] = useActionState<AuthState, FormData>(signIn, undefined);
  return (
    <form action={action} className="flex flex-col gap-3.5">
      {state?.error && (
        <div role="alert" aria-live="polite" className="rounded-[10px] border border-danger/30 bg-danger-soft px-3.5 py-2.5 text-sm text-danger">
          {state.error}
        </div>
      )}
      <div>
        <label className="mb-1.5 block text-[13px] font-semibold text-[#5f5142]">Email</label>
        <input name="email" type="email" autoComplete="email" placeholder="you@email.com" required className={fieldCls} />
      </div>
      <div>
        <label className="mb-1.5 block text-[13px] font-semibold text-[#5f5142]">Password</label>
        <input name="password" type="password" autoComplete="current-password" placeholder="••••••••" required className={fieldCls} />
      </div>
      <button disabled={pending} className="mt-2 w-full cursor-pointer rounded-xl bg-primary py-[15px] text-[16px] font-semibold text-primary-foreground transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60">
        {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
