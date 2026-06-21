import Link from "next/link";
import { signUp } from "../actions";
import { Card, Field, Input, Select, Button } from "@/components/ui";

export default function SignupPage() {
  return (
    <main className="flex flex-1 items-center justify-center px-4 py-16">
      <Card className="w-full max-w-sm p-8">
        <h1 className="text-2xl font-semibold">Create account</h1>
        <p className="mt-1 text-sm text-muted">Join as a client or a braider.</p>
        <form action={signUp} className="mt-6 space-y-4">
          <Field label="Full name">
            <Input name="fullName" placeholder="Ada Okoye" required />
          </Field>
          <Field label="Email">
            <Input name="email" type="email" placeholder="you@example.com" required />
          </Field>
          <Field label="Password">
            <Input name="password" type="password" placeholder="At least 8 characters" minLength={8} required />
          </Field>
          <Field label="I'm signing up as">
            <Select name="role" required defaultValue="client">
              <option value="client">A client looking for a braider</option>
              <option value="braider">A braider offering services</option>
            </Select>
          </Field>
          <Button type="submit" className="w-full">Sign up</Button>
        </form>
        <p className="mt-6 text-center text-sm text-muted">
          Already have an account? <Link href="/login" className="font-medium text-primary hover:underline">Log in</Link>
        </p>
      </Card>
    </main>
  );
}
