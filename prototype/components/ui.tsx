// 갈릴레오 admin 화면(AdminPageHeader·StatusBadge 등)과 같은 모양의 최소 부품
import { XIcon } from "lucide-react";
import type { ButtonHTMLAttributes, ReactNode } from "react";

const BTN = {
  primary: "bg-primary text-primary-foreground hover:bg-primary/90",
  outline: "border border-border bg-background hover:bg-muted",
  ghost: "hover:bg-muted text-muted-foreground hover:text-foreground",
  danger: "bg-destructive text-white hover:bg-destructive/90",
};

export function Button({ variant = "primary", className = "", ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: keyof typeof BTN }) {
  return (
    <button
      {...p}
      className={`inline-flex h-8 cursor-pointer items-center justify-center gap-1.5 rounded-md px-3 text-xs font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${BTN[variant]} ${className}`}
    />
  );
}

export function PageHeader({ category, title, description, actions }: { category?: string; title: string; description?: string; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        {category && <div className="mb-1 text-xs font-semibold text-primary/80">{category}</div>}
        <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
        {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
    </div>
  );
}

export function Card({ title, actions, children, className = "" }: { title?: ReactNode; actions?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`rounded-xl border border-border bg-card shadow-xs ${className}`}>
      {title && (
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <h2 className="text-sm font-semibold">{title}</h2>
          {actions}
        </div>
      )}
      <div className="overflow-x-auto p-4">{children}</div>
    </section>
  );
}

export type Tone = "success" | "warning" | "danger" | "neutral" | "info";
const TONE: Record<Tone, string> = {
  success: "bg-emerald-50 text-emerald-700 border-emerald-200 [&>i]:bg-emerald-500",
  warning: "bg-amber-50 text-amber-700 border-amber-200 [&>i]:bg-amber-500",
  danger: "bg-rose-50 text-rose-700 border-rose-200 [&>i]:bg-rose-500",
  neutral: "bg-slate-100 text-slate-700 border-slate-200 [&>i]:bg-slate-400",
  info: "bg-sky-50 text-sky-700 border-sky-200 [&>i]:bg-sky-500",
};
export function Badge({ tone = "neutral", children }: { tone?: Tone; children: ReactNode }) {
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2 py-0.5 text-[11px] font-semibold ${TONE[tone]}`}>
      <i className="size-1.5 rounded-full" />
      {children}
    </span>
  );
}

export function Tabs<T extends string>({ value, onChange, items }: { value: T; onChange: (v: T) => void; items: { key: T; label: ReactNode }[] }) {
  return (
    <div className="mb-4 inline-flex rounded-lg bg-muted p-1">
      {items.map((it) => (
        <button
          key={it.key}
          onClick={() => onChange(it.key)}
          className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-medium ${value === it.key ? "bg-background shadow-xs" : "text-muted-foreground hover:text-foreground"}`}
        >
          {it.label}
        </button>
      ))}
    </div>
  );
}

export function Modal({ open, title, onClose, children, footer, wide }: { open: boolean; title: string; onClose: () => void; children: ReactNode; footer?: ReactNode; wide?: boolean }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={onClose}>
      <div className={`flex max-h-[90dvh] w-full flex-col rounded-xl bg-background shadow-xl ${wide ? "max-w-3xl" : "max-w-lg"}`} onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between border-b border-border px-5 py-3">
          <h3 className="text-sm font-semibold">{title}</h3>
          <button onClick={onClose} className="cursor-pointer text-muted-foreground hover:text-foreground" aria-label="닫기"><XIcon className="size-4" /></button>
        </div>
        <div className="flex-1 overflow-y-auto p-5">{children}</div>
        {footer && <div className="flex justify-end gap-2 border-t border-border px-5 py-3">{footer}</div>}
      </div>
    </div>
  );
}

export function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="block space-y-1.5">
      <span className="text-xs font-medium">{label}</span>
      {children}
      {hint && <span className="block text-[11px] text-muted-foreground">{hint}</span>}
    </label>
  );
}

export const inputCls = "h-8 w-full rounded-md border border-input bg-background px-2.5 text-sm outline-none focus:ring-2 focus:ring-ring/40";
export const textareaCls = "w-full rounded-md border border-input bg-background p-2.5 font-mono text-xs outline-none focus:ring-2 focus:ring-ring/40";
export const thCls = "whitespace-nowrap px-3 py-2 text-left text-[11px] font-semibold uppercase tracking-wide text-muted-foreground";
export const tdCls = "whitespace-nowrap px-3 py-2.5 text-sm";

export function scoreTone(score: number, threshold: number): Tone {
  return score >= threshold ? "success" : score >= threshold - 15 ? "warning" : "danger";
}

export function GateBadge({ result }: { result: "PASS" | "BLOCK" | "OVERRIDE" }) {
  if (result === "PASS") return <Badge tone="success">배포 가능</Badge>;
  if (result === "OVERRIDE") return <Badge tone="warning">예외 승인</Badge>;
  return <Badge tone="danger">배포 차단</Badge>;
}

export function Notice({ children }: { children: ReactNode }) {
  return <div className="mb-4 rounded-lg border border-dashed border-sky-300 bg-sky-50/60 px-3 py-2 text-xs text-sky-800">{children}</div>;
}
