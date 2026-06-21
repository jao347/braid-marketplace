"use client";
import { useActionState } from "react";
import { signUp, type AuthState } from "../actions";

const fieldCls = "w-full rounded-[10px] border border-[#ddccb4] bg-surface px-3.5 py-3 text-[15px] text-ink placeholder:text-[#c3b6a2] focus:outline-none focus:ring-2 focus:ring-primary";
const segLabel = "flex-1 cursor-pointer rounded-[9px] py-2.5 text-center text-sm font-semibold text-[#7a6c5c] transition-colors";

export function SignupForm() {
  const [state, action, pending] = useActionState<AuthState, FormData>(signUp, undefined);
  return (
    <form action={action} className="flex flex-col gap-3.5">
      {state?.error && (
        <div role="alert" aria-live="polite" className="rounded-[10px] border border-danger/30 bg-danger-soft px-3.5 py-2.5 text-sm text-danger">
          {state.error}
        </div>
      )}

      <div className="flex gap-2 rounded-xl bg-[#efe5d5] p-1.5">
        <input type="radio" name="role" id="role-client" value="client" defaultChecked className="peer/c sr-only" />
        <label htmlFor="role-client" className={`${segLabel} peer-checked/c:bg-surface peer-checked/c:text-ink peer-checked/c:shadow-sm`}>I&apos;m booking braids</label>
        <input type="radio" name="role" id="role-braider" value="braider" className="peer/b sr-only" />
        <label htmlFor="role-braider" className={`${segLabel} peer-checked/b:bg-surface peer-checked/b:text-ink peer-checked/b:shadow-sm`}>I&apos;m a braider</label>
      </div>

      <div>
        <label className="mb-1.5 block text-[13px] font-semibold text-[#5f5142]">Full name</label>
        <input name="fullName" autoComplete="name" placeholder="Tasha Reynolds" required className={fieldCls} />
      </div>
      <div>
        <label className="mb-1.5 block text-[13px] font-semibold text-[#5f5142]">Email</label>
        <input name="email" type="email" autoComplete="email" placeholder="you@email.com" required className={fieldCls} />
      </div>
      <div>
        <label className="mb-1.5 block text-[13px] font-semibold text-[#5f5142]">Password</label>
        <input name="password" type="password" autoComplete="new-password" placeholder="At least 8 characters" minLength={8} required className={fieldCls} />
      </div>
      <button disabled={pending} className="mt-2 w-full cursor-pointer rounded-xl bg-primary py-[15px] text-[16px] font-semibold text-primary-foreground transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60">
        {pending ? "Creating account…" : "Create account"}
      </button>
      <p className="m-0 mt-1.5 text-center text-xs leading-relaxed text-[#a8987f]">
        By continuing you agree to Zuri&apos;s Terms &amp; Privacy Policy.
      </p>
    </form>
  );
}
