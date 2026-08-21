import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Save, Plus, X, Globe2, Copy, Check, UserPlus, Mail, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useWedding } from '@/contexts/WeddingContext';
import { useAuth } from '@/contexts/AuthContext';
import { PageTitle } from '@/components/shared';
import { useCollaborators, useInviteCollaborator, useRemoveCollaborator } from '@/hooks/useCollaborators';

export default function SettingsPage() {
  const { t } = useTranslation();
  const { wedding, setWedding } = useWedding();
  const { user } = useAuth();
  const { i18n } = useTranslation();
  const [form, setForm] = useState(wedding);
  const [saved, setSaved] = useState(false);
  const [copied, setCopied] = useState(false);
  const mesaUrl = wedding.slug ? `${window.location.origin}/mesa/${wedding.slug}` : '';

  const handleCopyMesaUrl = async () => {
    if (!mesaUrl) return;
    await navigator.clipboard.writeText(mesaUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  useEffect(() => { setForm(wedding); }, [wedding]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setWedding(form);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const addMenuOption = () => { setForm({ ...form, menuOptions: [...form.menuOptions, ''] }); };
  const updateMenuOption = (i: number, value: string) => { setForm({ ...form, menuOptions: form.menuOptions.map((m, idx) => idx === i ? value : m) }); };
  const removeMenuOption = (i: number) => { setForm({ ...form, menuOptions: form.menuOptions.filter((_, idx) => idx !== i) }); };

  return (
    <div className="animate-fade-in">
      <PageTitle eyebrow={t('nav.settings')} title={t('settings.title')} />

      <form onSubmit={handleSave} className="space-y-6">
        <Card className="border-border/70 shadow-soft">
          <CardHeader><CardTitle className="font-serif text-3xl">{t('settings.wedding')}</CardTitle></CardHeader>
          <CardContent className="space-y-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <div><Label>{t('settings.brideName')}</Label><Input value={form.brideName} onChange={(e) => setForm({ ...form, brideName: e.target.value })} className="mt-1.5" /></div>
              <div><Label>{t('settings.groomName')}</Label><Input value={form.groomName} onChange={(e) => setForm({ ...form, groomName: e.target.value })} className="mt-1.5" /></div>
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              <div><Label>{t('settings.weddingDate')}</Label><Input type="date" value={form.weddingDate} onChange={(e) => setForm({ ...form, weddingDate: e.target.value })} className="mt-1.5" /></div>
              <div><Label>{t('settings.venue')}</Label><Input value={form.venue} onChange={(e) => setForm({ ...form, venue: e.target.value })} className="mt-1.5" /></div>
            </div>
            <div className="grid gap-5 sm:grid-cols-3">
              <div><Label>{t('settings.ceremonyTime')}</Label><Input type="time" value={form.ceremonyTime} onChange={(e) => setForm({ ...form, ceremonyTime: e.target.value })} className="mt-1.5" /></div>
              <div><Label>{t('settings.cocktailTime')}</Label><Input type="time" value={form.cocktailTime} onChange={(e) => setForm({ ...form, cocktailTime: e.target.value })} className="mt-1.5" /></div>
              <div><Label>{t('settings.dinnerTime')}</Label><Input type="time" value={form.dinnerTime} onChange={(e) => setForm({ ...form, dinnerTime: e.target.value })} className="mt-1.5" /></div>
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              <div><Label>{t('settings.expectedGuests')}</Label><Input type="number" value={form.expectedGuests} onChange={(e) => setForm({ ...form, expectedGuests: Number(e.target.value) })} className="mt-1.5" /></div>
              <div><Label>{t('settings.hashtag')}</Label><Input value={form.hashtag} onChange={(e) => setForm({ ...form, hashtag: e.target.value })} className="mt-1.5" /></div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/70 shadow-soft">
          <CardHeader><CardTitle className="font-serif text-3xl">{t('settings.menuOptions')}</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {form.menuOptions.map((option, i) => (
              <div key={i} className="flex items-center gap-2">
                <Input value={option} onChange={(e) => updateMenuOption(i, e.target.value)} className="flex-1" />
                <button type="button" onClick={() => removeMenuOption(i)} className="rounded-lg p-2 text-muted-foreground transition hover:bg-destructive/10 hover:text-destructive"><X className="h-4 w-4" /></button>
              </div>
            ))}
            <Button type="button" variant="outline" size="sm" onClick={addMenuOption} className="rounded-full"><Plus className="mr-2 h-4 w-4" />{t('settings.addMenuOption')}</Button>
          </CardContent>
        </Card>

        <Card className="border-border/70 shadow-soft">
          <CardHeader><CardTitle className="font-serif text-3xl">{t('mesa.title')}</CardTitle></CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">Partilhe este link com os vossos convidados para eles encontrarem a mesa sem precisarem de conta.</p>
            <div className="mt-3 flex items-center gap-2">
              <Input value={mesaUrl} readOnly className="bg-muted/40 text-xs" />
              <Button type="button" variant="outline" size="icon" onClick={handleCopyMesaUrl} disabled={!mesaUrl}>
                {copied ? <Check className="h-4 w-4 text-success" /> : <Copy className="h-4 w-4" />}
              </Button>
            </div>
          </CardContent>
        </Card>

        <CollaboratorsCard weddingId={wedding.id} />

        <Card className="border-border/70 shadow-soft">
          <CardHeader><CardTitle className="font-serif text-3xl">{t('settings.profile')}</CardTitle></CardHeader>
          <CardContent className="space-y-5">
            <div><Label>{t('settings.userName')}</Label><Input value={user?.name ?? ''} readOnly className="mt-1.5 bg-muted/40" /></div>
            <div><Label>Email</Label><Input value={user?.email ?? ''} readOnly className="mt-1.5 bg-muted/40" /></div>
          </CardContent>
        </Card>

        <Card className="border-border/70 shadow-soft">
          <CardHeader><CardTitle className="font-serif text-3xl">{t('settings.preferences')}</CardTitle></CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3"><Globe2 className="h-5 w-5 text-primary" /><div><p className="text-sm font-medium">{t('settings.language')}</p><p className="text-xs text-muted-foreground">{i18n.language === 'pt' ? 'Português' : 'English'}</p></div></div>
              <Button variant="outline" size="sm" className="rounded-full" onClick={() => { const next = i18n.language === 'pt' ? 'en' : 'pt'; i18n.changeLanguage(next); localStorage.setItem('vestal-lang', next); }}>{i18n.language === 'pt' ? 'EN' : 'PT'}</Button>
            </div>
          </CardContent>
        </Card>

        <div className="flex items-center gap-4">
          <Button type="submit" size="lg" className="rounded-full"><Save className="mr-2 h-4 w-4" />{t('common.save')}</Button>
          {saved && <span className="text-sm text-success">Guardado!</span>}
        </div>
      </form>
    </div>
  );
}

function CollaboratorsCard({ weddingId }: { weddingId: string }) {
  const { user } = useAuth();
  const { data: collaborators = [], isLoading } = useCollaborators(weddingId);
  const invite = useInviteCollaborator(weddingId);
  const remove = useRemoveCollaborator(weddingId);
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleInvite = () => {
    setError(null);
    const trimmed = email.trim();
    if (!trimmed || !trimmed.includes('@')) {
      setError('Introduza um email válido.');
      return;
    }
    if (trimmed.toLowerCase() === user?.email?.toLowerCase()) {
      setError('Esse é o vosso próprio email.');
      return;
    }
    invite.mutate(trimmed, {
      onSuccess: () => setEmail(''),
      onError: (err: unknown) => setError(err instanceof Error ? err.message : 'Não foi possível convidar.'),
    });
  };

  return (
    <Card className="border-border/70 shadow-soft">
      <CardHeader><CardTitle className="font-serif text-3xl">Gerir a dois</CardTitle></CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-muted-foreground">Convide o vosso parceiro/a para gerir este casamento com a própria conta. Basta convidar o email — quando essa pessoa criar conta (ou entrar) com esse email, passa a ver e editar tudo o que aqui está.</p>
        <div className="flex flex-col gap-2 sm:flex-row">
          <div className="relative flex-1">
            <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="parceiro@email.com" className="h-11 rounded-xl pl-10" />
          </div>
          <Button type="button" onClick={handleInvite} disabled={invite.isPending} className="h-11 rounded-xl px-5">
            {invite.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <UserPlus className="mr-2 h-4 w-4" />}
            Convidar
          </Button>
        </div>
        {error && <p className="rounded-lg bg-destructive/10 px-4 py-2 text-sm text-destructive">{error}</p>}
        {isLoading ? (
          <p className="text-sm text-muted-foreground">A carregar...</p>
        ) : collaborators.length > 0 ? (
          <div className="space-y-2">
            {collaborators.map((c) => (
              <div key={c.id} className="flex items-center justify-between rounded-xl bg-muted/40 px-4 py-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-rose/25 font-serif text-sm">{c.email[0]?.toUpperCase()}</div>
                  <span className="text-sm">{c.email}</span>
                </div>
                <button type="button" onClick={() => remove.mutate(c.id)} className="rounded-lg p-1.5 text-muted-foreground transition hover:bg-destructive/10 hover:text-destructive" title="Remover acesso"><X className="h-4 w-4" /></button>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-muted-foreground">Ainda não convidaram ninguém.</p>
        )}
      </CardContent>
    </Card>
  );
}
