import Link from "next/link";
import { AuthShell } from "../auth-shell";
import { SignupForm } from "./signup-form";

export default function SignupPage() {
  return (
    <AuthShell>
      <h2 className="m-0 mb-1.5 font-display text-[30px] text-ink">Create your account</h2>
      <p className="m-0 mb-6 text-[15px] text-[#7a6c5c]">
        Already have one? <Link href="/login" className="font-semibold text-primary hover:underline">Sign in</Link>
      </p>
      <SignupForm />
    </AuthShell>
  );
}
