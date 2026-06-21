import Link from "next/link";
import { AuthShell } from "../auth-shell";
import { LoginForm } from "./login-form";

export default function LoginPage() {
  return (
    <AuthShell>
      <h2 className="m-0 mb-1.5 font-display text-[30px] text-ink">Welcome back</h2>
      <p className="m-0 mb-6 text-[15px] text-[#7a6c5c]">
        New to Zuri? <Link href="/signup" className="font-semibold text-primary hover:underline">Create an account</Link>
      </p>
      <LoginForm />
    </AuthShell>
  );
}
