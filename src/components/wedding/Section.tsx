import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

export function Section({ n, title, subtitle, icon: Icon, children, action }: {
  n: number; title: string; subtitle: string; icon: LucideIcon; children?: ReactNode; action?: ReactNode;
}) {
  return (
    <section className="rounded-3xl border border-border bg-card p-6 shadow-soft backdrop-blur-sm sm:p-10">
      <div className="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-4 sm:gap-6">
        <div className="flex size-14 shrink-0 items-center justify-center rounded-full bg-secondary text-primary sm:size-16">
          <Icon className="size-7" strokeWidth={1.5} />
        </div>
        <div className="min-w-0">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <h2 className="font-serif text-2xl font-semibold text-primary sm:text-3xl">
                <span className="text-gold">{n}.</span> {title}
              </h2>
              <p className="mt-1 text-sm italic text-muted-foreground">{subtitle}</p>
            </div>
            {action}
          </div>
        </div>
      </div>
      {children && <div className="mt-8">{children}</div>}
    </section>
  );
}

export function Field({ label, required, optional, error, children, className = "" }: {
  label: string; required?: boolean; optional?: boolean; error?: string | undefined; children: ReactNode; className?: string;
}) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-2 block text-sm font-medium text-foreground">
        {label}
        {required && <span className="text-rose"> *</span>}
        {optional && <span className="font-normal text-muted-foreground"> (Optional)</span>}
      </span>
      {children}
      {error && <span className="mt-1.5 block text-sm text-destructive">{error}</span>}
    </label>
  );
}
