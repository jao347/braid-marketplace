import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";

export function cn(...parts: (string | false | null | undefined)[]) {
  return parts.filter(Boolean).join(" ");
}

export function Container({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn("mx-auto w-full max-w-5xl px-4 sm:px-6", className)}>{children}</div>;
}

type Variant = "primary" | "secondary" | "ghost" | "danger";

const VARIANTS: Record<Variant, string> = {
  primary: "bg-primary text-primary-foreground hover:bg-primary-hover shadow-soft",
  secondary: "bg-surface text-ink ring-1 ring-line hover:bg-canvas",
  ghost: "text-ink hover:bg-primary-soft",
  danger: "bg-surface text-danger ring-1 ring-danger/30 hover:bg-danger-soft",
};

// Shared button styling so <Link> and <button> look identical.
export function btn(variant: Variant = "primary", className?: string) {
  return cn(
    "inline-flex min-h-11 items-center justify-center gap-2 rounded-[var(--radius)] px-5 text-sm font-medium",
    "cursor-pointer transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-50",
    VARIANTS[variant],
    className,
  );
}

export function Button({
  variant = "primary",
  className,
  children,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return (
    <button className={btn(variant, className)} {...props}>
      {children}
    </button>
  );
}

export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div className={cn("rounded-[var(--radius)] bg-surface ring-1 ring-line shadow-soft", className)}>
      {children}
    </div>
  );
}

const fieldBase =
  "w-full min-h-11 rounded-[var(--radius)] bg-surface px-3.5 text-sm text-ink ring-1 ring-line " +
  "placeholder:text-muted transition-shadow focus:ring-2 focus:ring-primary focus:outline-none";

export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cn(fieldBase, className)} {...props} />;
}

export function Textarea({ className, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={cn(fieldBase, "min-h-24 py-2.5 leading-relaxed", className)} {...props} />;
}

export function Select({ className, children, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return <select className={cn(fieldBase, className)} {...props}>{children}</select>;
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block space-y-1.5">
      <span className="text-sm font-medium text-ink">{label}</span>
      {children}
    </label>
  );
}

const BADGE: Record<string, string> = {
  pending: "bg-accent-soft text-accent",
  approved: "bg-success-soft text-success",
  completed: "bg-primary-soft text-primary",
  declined: "bg-danger-soft text-danger",
  rejected: "bg-danger-soft text-danger",
  cancelled: "bg-canvas text-muted ring-1 ring-line",
};

export function Badge({ status }: { status: string }) {
  return (
    <span className={cn("inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium capitalize", BADGE[status] ?? "bg-canvas text-muted")}>
      {status}
    </span>
  );
}

export function PageHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <header className="space-y-1">
      <h1 className="text-3xl font-semibold tracking-tight">{title}</h1>
      {subtitle && <p className="text-muted">{subtitle}</p>}
    </header>
  );
}
