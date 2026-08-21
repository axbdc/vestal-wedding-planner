import { CalendarDays } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

export function PageTitle({ eyebrow, title, description, action }: {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
      <div>
        {eyebrow && <p className="text-xs font-semibold uppercase tracking-[0.24em] text-primary">{eyebrow}</p>}
        <h1 className="mt-2 font-serif text-5xl leading-none text-foreground sm:text-6xl">{title}</h1>
        {description && <p className="mt-3 text-sm text-muted-foreground">{description}</p>}
      </div>
      {action}
    </div>
  );
}

export function StatCard({ icon: Icon, label, value, detail, children }: {
  icon: typeof CalendarDays;
  label: string;
  value: string;
  detail: string;
  children?: React.ReactNode;
}) {
  return (
    <Card className="border-border/70 shadow-soft">
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">{label}</span>
          <Icon className="h-5 w-5 text-primary" />
        </div>
        <p className="mt-5 font-serif text-5xl">{value}</p>
        <p className="mt-2 text-xs text-muted-foreground">{detail}</p>
        {children}
      </CardContent>
    </Card>
  );
}

export function InfoRow({ icon: Icon, label, value }: {
  icon: typeof CalendarDays;
  label: string;
  value: string;
}) {
  return (
    <div className="flex gap-3">
      <Icon className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
      <div>
        <p className="text-[10px] uppercase tracking-[0.15em] text-muted-foreground">{label}</p>
        <p className="mt-1 text-sm leading-5">{value}</p>
      </div>
    </div>
  );
}

export function FloralOrnament({ className = '' }: { className?: string }) {
  return <div className={`pointer-events-none select-none font-serif text-3xl tracking-[0.35em] text-primary/30 ${className}`}>✧ ❧ ✧</div>;
}

export function formatCurrency(value: number): string {
  return `€${value.toLocaleString('pt-PT')}`;
}

export function formatDate(dateStr: string, opts?: Intl.DateTimeFormatOptions): string {
  return new Date(dateStr).toLocaleDateString('pt-PT', opts ?? { day: '2-digit', month: 'short', year: 'numeric' });
}
