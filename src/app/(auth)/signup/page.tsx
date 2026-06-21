import { signUp } from "../actions";

export default function SignupPage() {
  return (
    <form action={signUp} className="mx-auto max-w-sm space-y-3 p-6">
      <h1 className="text-xl font-semibold">Create account</h1>
      <input name="fullName" placeholder="Full name" required className="w-full border p-2" />
      <input name="email" type="email" placeholder="Email" required className="w-full border p-2" />
      <input name="password" type="password" placeholder="Password (min 8)" required className="w-full border p-2" />
      <select name="role" required className="w-full border p-2">
        <option value="client">I&apos;m a client</option>
        <option value="braider">I&apos;m a braider</option>
      </select>
      <button className="w-full bg-black p-2 text-white">Sign up</button>
    </form>
  );
}
