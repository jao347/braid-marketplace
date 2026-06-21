import Link from "next/link";
import { signIn } from "../actions";
import { AuthShell } from "../auth-shell";

const fieldCls = "w-full rounded-[10px] border border-[#ddccb4] bg-surface px-3.5 py-3 text-[15px] text-ink placeholder:text-[#c3b6a2] focus:outline-none focus:ring-2 focus:ring-primary";

export default function LoginPage() {
  return (
    <AuthShell>
      <h2 className="m-0 mb-1.5 font-display text-[30px] text-ink">Welcome back</h2>
      <p className="m-0 mb-6 text-[15px] text-[#7a6c5c]">
        New to Zuri? <Link href="/signup" className="font-semibold text-primary hover:underline">Create an account</Link>
      </p>
      <form action={signIn} className="flex flex-col gap-3.5">
        <div>
          <label className="mb-1.5 block text-[13px] font-semibold text-[#5f5142]">Email</label>
          <input name="email" type="email" placeholder="you@email.com" required className={fieldCls} />
        </div>
        <div>
          <label className="mb-1.5 block text-[13px] font-semibold text-[#5f5142]">Password</label>
          <input name="password" type="password" placeholder="••••••••" required className={fieldCls} />
        </div>
        <button className="mt-2 w-full cursor-pointer rounded-xl bg-primary py-[15px] text-[16px] font-semibold text-primary-foreground transition-colors hover:bg-primary-hover">
          Sign in
        </button>
      </form>
    </AuthShell>
  );
}
