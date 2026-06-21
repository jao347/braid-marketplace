import { signIn } from "../actions";

export default function LoginPage() {
  return (
    <form action={signIn} className="mx-auto max-w-sm space-y-3 p-6">
      <h1 className="text-xl font-semibold">Log in</h1>
      <input name="email" type="email" placeholder="Email" required className="w-full border p-2" />
      <input name="password" type="password" placeholder="Password" required className="w-full border p-2" />
      <button className="w-full bg-black p-2 text-white">Log in</button>
    </form>
  );
}
