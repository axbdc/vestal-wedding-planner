import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Search, Loader2, Crown, MapPin, CalendarDays, Users2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { getPublicWedding, findMyTable, type PublicWedding, type MesaResult } from '@/services/mesa';

export default function MesaPage() {
  const { slug } = useParams();
  const { t } = useTranslation();
  const [wedding, setWedding] = useState<PublicWedding | null>(null);
  const [weddingLoading, setWeddingLoading] = useState(true);
  const [name, setName] = useState('');
  const [result, setResult] = useState<MesaResult | null>(null);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!slug) return;
    getPublicWedding(slug)
      .then(setWedding)
      .catch(() => setWedding(null))
      .finally(() => setWeddingLoading(false));
  }, [slug]);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!slug || !name.trim()) return;
    setSearching(true);
    setError(null);
    try {
      const res = await findMyTable(slug, name.trim());
      setResult(res);
    } catch {
      setError(t('mesa.notFound'));
    } finally {
      setSearching(false);
    }
  };

  const coupleName = wedding ? `${wedding.brideName} & ${wedding.groomName}` : '';

  return (
    <main className="flex min-h-screen flex-col items-center bg-background px-6 py-12">
      <div className="mb-10 flex items-center gap-3">
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10"><Crown className="h-4 w-4" /></span>
        <span className="font-serif text-3xl font-semibold tracking-wide">Vestal</span>
      </div>

      {weddingLoading ? (
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      ) : !wedding ? (
        <Card className="w-full max-w-md border-border/70 shadow-soft">
          <CardContent className="p-8 text-center">
            <p className="text-muted-foreground">{t('mesa.notFound')}</p>
          </CardContent>
        </Card>
      ) : (
        <div className="w-full max-w-md">
          <div className="mb-8 text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-primary">{t('mesa.welcome')}</p>
            <h1 className="mt-2 font-serif text-5xl leading-none text-foreground">{coupleName}</h1>
            {wedding.weddingDate && (
              <p className="mt-3 flex items-center justify-center gap-2 text-sm text-muted-foreground">
                <CalendarDays className="h-4 w-4" />
                {new Date(wedding.weddingDate).toLocaleDateString('pt-PT', { day: 'numeric', month: 'long', year: 'numeric' })}
              </p>
            )}
            {wedding.venue && (
              <p className="mt-1 flex items-center justify-center gap-2 text-sm text-muted-foreground">
                <MapPin className="h-4 w-4" />
                {wedding.venue}
              </p>
            )}
          </div>

          {!result?.found ? (
            <Card className="border-border/70 shadow-soft">
              <CardContent className="p-6">
                <p className="mb-4 text-center text-sm text-muted-foreground">{t('mesa.subtitle')}</p>
                <form onSubmit={handleSearch} className="space-y-4">
                  <Input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={t('mesa.inputPlaceholder')}
                    className="h-12 rounded-xl text-center"
                    required
                  />
                  {error && <p className="rounded-lg bg-destructive/10 px-4 py-2 text-center text-sm text-destructive">{error}</p>}
                  <Button type="submit" size="lg" disabled={searching} className="h-12 w-full rounded-xl">
                    {searching ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Search className="mr-2 h-4 w-4" />}
                    {t('mesa.find')}
                  </Button>
                </form>
              </CardContent>
            </Card>
          ) : (
            <Card className="border-border/70 shadow-soft">
              <CardContent className="p-8 text-center">
                <p className="text-sm text-muted-foreground">{result.guest?.firstName} {result.guest?.lastName}</p>
                {result.table ? (
                  <>
                    <p className="mt-4 text-xs font-semibold uppercase tracking-[0.24em] text-primary">{t('mesa.table')}</p>
                    <p className="mt-2 font-serif text-6xl text-foreground">{result.table.name}</p>
                    {result.tablemates && result.tablemates.length > 0 && (
                      <div className="mt-6 border-t border-border pt-5">
                        <p className="flex items-center justify-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground"><Users2 className="h-3.5 w-3.5" />Também nesta mesa</p>
                        <ul className="mt-3 space-y-1 text-sm text-muted-foreground">
                          {result.tablemates.map((g, i) => <li key={i}>{g.firstName} {g.lastName}</li>)}
                        </ul>
                      </div>
                    )}
                  </>
                ) : (
                  <p className="mt-4 text-muted-foreground">Mesa por atribuir — por favor contactem os noivos.</p>
                )}
                {result.guest?.menuChoice && (
                  <p className="mt-6 text-sm text-muted-foreground">{t('mesa.yourMenu')}: <span className="font-medium text-foreground">{result.guest.menuChoice}</span></p>
                )}
                <button onClick={() => { setResult(null); setName(''); }} className="mt-8 text-sm font-medium text-primary hover:underline">{t('mesa.back')}</button>
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </main>
  );
}
