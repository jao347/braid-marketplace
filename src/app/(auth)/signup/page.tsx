import Link from "next/link";
import { signUp } from "../actions";
import { AuthShell } from "../auth-shell";

const fieldCls = "w-full rounded-[10px] border border-[#ddccb4] bg-surface px-3.5 py-3 text-[15px] text-ink placeholder:text-[#c3b6a2] focus:outline-none focus:ring-2 focus:ring-primary";
const segLabel = "flex-1 cursor-pointer rounded-[9px] py-2.5 text-center text-sm font-semibold text-[#7a6c5c] transition-colors";

export default function SignupPage() {
  return (
    <AuthShell>
      <h2 className="m-0 mb-1.5 font-display text-[30px] text-ink">Create your account</h2>
      <p className="m-0 mb-6 text-[15px] text-[#7a6c5c]">
        Already have one? <Link href="/login" className="font-semibold text-primary hover:underline">Sign in</Link>
      </p>

      <form action={signUp} className="flex flex-col gap-3.5">
        {/* role segmented control (pure CSS) */}
        <div className="flex gap-2 rounded-xl bg-[#efe5d5] p-1.5">
          <input type="radio" name="role" id="role-client" value="client" defaultChecked className="peer/c sr-only" />
          <label htmlFor="role-client" className={`${segLabel} peer-checked/c:bg-surface peer-checked/c:text-ink peer-checked/c:shadow-sm`}>I&apos;m booking braids</label>
          <input type="radio" name="role" id="role-braider" value="braider" className="peer/b sr-only" />
          <label htmlFor="role-braider" className={`${segLabel} peer-checked/b:bg-surface peer-checked/b:text-ink peer-checked/b:shadow-sm`}>I&apos;m a braider</label>
        </div>

        <div>
          <label className="mb-1.5 block text-[13px] font-semibold text-[#5f5142]">Full name</label>
          <input name="fullName" placeholder="Tasha Reynolds" required className={fieldCls} />
        </div>
        <div>
          <label className="mb-1.5 block text-[13px] font-semibold text-[#5f5142]">Email</label>
          <input name="email" type="email" placeholder="you@email.com" required className={fieldCls} />
        </div>
        <div>
          <label className="mb-1.5 block text-[13px] font-semibold text-[#5f5142]">Password</label>
          <input name="password" type="password" placeholder="At least 8 characters" minLength={8} required className={fieldCls} />
        </div>
        <button className="mt-2 w-full cursor-pointer rounded-xl bg-primary py-[15px] text-[16px] font-semibold text-primary-foreground transition-colors hover:bg-primary-hover">
          Create account
        </button>
        <p className="m-0 mt-1.5 text-center text-xs leading-relaxed text-[#a8987f]">
          By continuing you agree to Zuri&apos;s Terms &amp; Privacy Policy.
        </p>
      </form>
    </AuthShell>
  );
}
