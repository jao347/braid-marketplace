import Link from "next/link";
import { signIn } from "../actions";
import { Card, Field, Input, Button } from "@/components/ui";

export default function LoginPage() {
  return (
    <main className="flex flex-1 items-center justify-center px-4 py-16">
      <Card className="w-full max-w-sm p-8">
        <h1 className="text-2xl font-semibold">Welcome back</h1>
        <p className="mt-1 text-sm text-muted">Log in to manage your bookings.</p>
        <form action={signIn} className="mt-6 space-y-4">
          <Field label="Email">
            <Input name="email" type="email" placeholder="you@example.com" required />
          </Field>
          <Field label="Password">
            <Input name="password" type="password" placeholder="••••••••" required />
          </Field>
          <Button type="submit" className="w-full">Log in</Button>
        </form>
        <p className="mt-6 text-center text-sm text-muted">
          New here? <Link href="/signup" className="font-medium text-primary hover:underline">Create an account</Link>
        </p>
      </Card>
    </main>
  );
}
