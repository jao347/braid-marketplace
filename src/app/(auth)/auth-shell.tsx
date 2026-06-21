import Link from "next/link";

export function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <main className="grid min-h-[calc(100vh-70px)] grid-cols-1 md:grid-cols-2">
      {/* brand panel */}
      <div className="relative hidden flex-col justify-between overflow-hidden bg-espresso p-14 text-canvas md:flex">
        <div className="pointer-events-none absolute inset-0 [background-image:repeating-linear-gradient(135deg,rgba(255,255,255,0.03)_0_16px,transparent_16px_32px)]" />
        <Link href="/" className="relative flex items-baseline gap-[3px]">
          <span className="font-display text-[28px]">Zuri</span>
          <span className="size-[7px] rounded-full bg-accent-bright" />
        </Link>
        <div className="relative">
          <h1 className="m-0 mb-[18px] font-display text-[46px] leading-[1.08] tracking-[-0.5px]">
            Your crown,<br />
            <span className="italic text-[#e9c98f]">in trusted hands.</span>
          </h1>
          <p className="m-0 max-w-[420px] text-[17px] leading-[1.6] text-[#d8c9b4]">
            Book knotless braids, locs and twists with admin-vetted stylists — and manage every request in one place.
          </p>
        </div>
        <div className="relative flex gap-7">
          <div>
            <div className="font-display text-[28px] text-[#e9c98f]">Vetted</div>
            <div className="text-[13px] text-[#b8a78e]">every braider</div>
          </div>
          <div>
            <div className="font-display text-[28px] text-[#e9c98f]">Simple</div>
            <div className="text-[13px] text-[#b8a78e]">request &amp; book</div>
          </div>
        </div>
      </div>

      {/* form panel */}
      <div className="flex items-center justify-center p-10">
        <div className="w-full max-w-[380px]">{children}</div>
      </div>
    </main>
  );
}
