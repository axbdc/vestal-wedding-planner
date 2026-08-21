import { useEffect, useState } from 'react';
import { Crown } from 'lucide-react';

export default function SplashScreen({ onDone }: { onDone: () => void }) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const start = Date.now();
    const duration = 2200;
    let raf: number;

    const tick = () => {
      const elapsed = Date.now() - start;
      const pct = Math.min(100, (elapsed / duration) * 100);
      setProgress(pct);
      if (pct < 100) {
        raf = requestAnimationFrame(tick);
      } else {
        setTimeout(onDone, 300);
      }
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [onDone]);

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#fbf8f3]">
      <div className="animate-scale-in">
        <div className="flex flex-col items-center">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-primary/10">
            <Crown className="h-8 w-8 text-primary" />
          </div>
          <h1 className="mt-6 font-serif text-5xl font-medium tracking-wide text-foreground">Vestal</h1>
          <p className="mt-2 text-xs uppercase tracking-[0.3em] text-muted-foreground">Wedding Planner</p>
        </div>
      </div>

      <div className="mt-12 w-48">
        <div className="h-0.5 w-full overflow-hidden rounded-full bg-primary/15">
          <div
            className="h-full rounded-full bg-primary transition-[width] duration-100 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
        <p className="mt-3 text-center text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
          A preparar o vosso dia...
        </p>
      </div>
    </div>
  );
}
