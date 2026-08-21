import { useEffect, useState, useCallback } from 'react';
import { ArrowRight, ArrowLeft, X, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';

export const TOUR_STORAGE_KEY = 'vestal-tour-done';

interface TourStep {
  selector: string;
  title: string;
  body: string;
}

const steps: TourStep[] = [
  {
    selector: '[data-tour="sidebar-countdown"]',
    title: 'A vossa contagem decrescente',
    body: 'Sempre que entrarem, veem logo aqui quantos dias faltam para o grande dia — atualizado automaticamente a partir da data que definiram.',
  },
  {
    selector: '[data-tour="nav-guests"]',
    title: 'Convidados',
    body: 'Adicionem a lista de convidados, acompanhem quem já respondeu e organizem-nos por lado, relação ou grupo.',
  },
  {
    selector: '[data-tour="nav-rsvp"]',
    title: 'RSVPs',
    body: 'Vejam de relance quem confirmou, quem recusou e quem ainda não respondeu — tudo num único lugar.',
  },
  {
    selector: '[data-tour="nav-budget"]',
    title: 'Orçamento',
    body: 'Registem valores estimados e reais por categoria e acompanhem sinais e saldos pendentes.',
  },
  {
    selector: '[data-tour="nav-settings"]',
    title: 'Definições e gestão a dois',
    body: 'Aqui podem convidar o vosso parceiro/a para gerir tudo com a própria conta, e em Convidados/Orçamento podem exportar tudo para PDF ou Excel a qualquer momento.',
  },
];

function getRect(selector: string): DOMRect | null {
  const el = document.querySelector(selector);
  if (!el) return null;
  const rect = el.getBoundingClientRect();
  if (rect.width === 0 && rect.height === 0) return null;
  return rect;
}

export default function OnboardingTour({ onDone }: { onDone: () => void }) {
  const [stepIndex, setStepIndex] = useState(0);
  const [rect, setRect] = useState<DOMRect | null>(null);

  const recompute = useCallback(() => {
    setRect(getRect(steps[stepIndex].selector));
  }, [stepIndex]);

  useEffect(() => {
    // Small delay lets layout (e.g. sidebar) settle before we measure.
    const t = setTimeout(recompute, 60);
    window.addEventListener('resize', recompute);
    window.addEventListener('scroll', recompute, true);
    return () => {
      clearTimeout(t);
      window.removeEventListener('resize', recompute);
      window.removeEventListener('scroll', recompute, true);
    };
  }, [recompute]);

  const step = steps[stepIndex];
  const isLast = stepIndex === steps.length - 1;

  const finish = () => {
    localStorage.setItem(TOUR_STORAGE_KEY, '1');
    onDone();
  };

  const next = () => {
    if (isLast) finish();
    else setStepIndex((i) => i + 1);
  };
  const prev = () => setStepIndex((i) => Math.max(0, i - 1));

  // Tooltip placement: to the right of the spotlight when there's room, else below/centered.
  const pad = 10;
  const tooltipStyle: React.CSSProperties = rect
    ? {
        position: 'fixed',
        top: Math.min(Math.max(rect.top, 16), window.innerHeight - 260),
        left: rect.right + 24 < window.innerWidth - 340 ? rect.right + 24 : Math.max(16, rect.left),
        zIndex: 70,
      }
    : { position: 'fixed', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', zIndex: 70 };

  return (
    <div className="fixed inset-0 z-[60]" role="dialog" aria-modal="true">
      <div
        className="absolute inset-0 bg-[#221a12]/55 transition-opacity"
        onClick={finish}
      />
      {rect && (
        <div
          className="pointer-events-none fixed rounded-2xl ring-2 ring-white/80 transition-all duration-300"
          style={{
            top: rect.top - pad,
            left: rect.left - pad,
            width: rect.width + pad * 2,
            height: rect.height + pad * 2,
            boxShadow: '0 0 0 9999px rgba(34,26,18,0.55)',
          }}
        />
      )}
      <div style={tooltipStyle} className="w-[320px] max-w-[90vw] rounded-2xl border border-border/70 bg-white p-5 shadow-2xl animate-scale-in">
        <div className="mb-3 flex items-center justify-between">
          <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-primary"><Sparkles className="h-3.5 w-3.5" />Tour rápido</span>
          <button onClick={finish} className="rounded-lg p-1 text-muted-foreground transition hover:bg-muted" aria-label="Fechar tour"><X className="h-4 w-4" /></button>
        </div>
        <h3 className="font-serif text-2xl leading-tight text-foreground">{step.title}</h3>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">{step.body}</p>
        <div className="mt-5 flex items-center justify-between">
          <div className="flex gap-1.5">
            {steps.map((_, i) => (
              <span key={i} className={`h-1.5 rounded-full transition-all ${i === stepIndex ? 'w-5 bg-primary' : 'w-1.5 bg-primary/25'}`} />
            ))}
          </div>
          <div className="flex items-center gap-2">
            {stepIndex > 0 && (
              <Button type="button" variant="ghost" size="sm" onClick={prev} className="rounded-full px-3"><ArrowLeft className="h-4 w-4" /></Button>
            )}
            <Button type="button" size="sm" onClick={next} className="rounded-full px-4">
              {isLast ? 'Concluir' : 'Seguinte'} {!isLast && <ArrowRight className="ml-1.5 h-3.5 w-3.5" />}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
