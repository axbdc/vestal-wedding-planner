import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Plus, X, Gift as GiftIcon, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Switch } from '@/components/ui/switch';
import { useWedding } from '@/contexts/WeddingContext';
import { useGifts, useCreateGift, useUpdateGift, useDeleteGift } from '@/hooks/useGifts';
import { useGuests } from '@/hooks/useGuests';
import { PageTitle, StatCard, formatCurrency } from '@/components/shared';
import type { GiftStatus } from '@/types/gift';

const statusConfig: Record<GiftStatus, { label: string; color: string }> = {
  available: { label: 'Disponível', color: 'bg-success/15 text-success' },
  reserved: { label: 'Reservado', color: 'bg-warning/20 text-[#8b622d]' },
  received: { label: 'Recebido', color: 'bg-primary/15 text-primary' },
  thankYouSent: { label: 'Agradecimento enviado', color: 'bg-muted text-muted-foreground' },
};

export default function GiftsPage() {
  const { t } = useTranslation();
  const { weddingId } = useWedding();
  const { data: gifts = [] } = useGifts(weddingId);
  const { data: guests = [] } = useGuests(weddingId);
  const createGift = useCreateGift(weddingId);
  const updateGift = useUpdateGift(weddingId);
  const deleteGift = useDeleteGift(weddingId);
  const [dialogOpen, setDialogOpen] = useState(false);

  const received = gifts.filter((g) => g.status === 'received' || g.status === 'thankYouSent').length;
  const pendingThanks = gifts.filter((g) => g.status === 'received').length;
  const totalValue = gifts.filter((g) => g.status === 'received' || g.status === 'thankYouSent').reduce((s, g) => s + g.estimatedPrice, 0);

  const guestName = (id: string | null) => {
    if (!id) return null;
    const g = guests.find((x) => x.id === id);
    return g ? `${g.firstName} ${g.lastName}` : null;
  };

  return (
    <div className="animate-fade-in">
      <PageTitle
        eyebrow={t('nav.gifts')}
        title={t('gifts.title')}
        action={<Button className="rounded-full" onClick={() => setDialogOpen(true)}><Plus className="mr-2 h-4 w-4" />{t('gifts.add')}</Button>}
      />

      <div className="mb-8 grid gap-4 sm:grid-cols-3">
        <StatCard icon={GiftIcon} label={t('gifts.totalItems')} value={String(gifts.length)} detail="Presentes na lista" />
        <StatCard icon={GiftIcon} label={t('gifts.receivedCount')} value={String(received)} detail={formatCurrency(totalValue)} />
        <StatCard icon={GiftIcon} label={t('gifts.thankYousPending')} value={String(pendingThanks)} detail="Aguardam agradecimento" />
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {gifts.map((gift) => (
          <Card key={gift.id} className="border-border/70 shadow-soft transition hover:shadow-card">
            <CardContent className="p-5">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h3 className="font-serif text-2xl">{gift.itemName}</h3>
                  <p className="mt-1 text-xs uppercase tracking-wider text-muted-foreground">{gift.store}</p>
                </div>
                <button onClick={() => deleteGift.mutate(gift.id)} className="ml-2 rounded-lg p-1 text-muted-foreground transition hover:bg-destructive/10 hover:text-destructive"><X className="h-4 w-4" /></button>
              </div>
              <p className="mt-3 font-serif text-3xl">{formatCurrency(gift.estimatedPrice)}</p>
              {gift.link && <a href={gift.link} target="_blank" rel="noreferrer" className="mt-2 flex items-center gap-1.5 text-xs text-primary hover:underline"><ExternalLink className="h-3 w-3" />Ver link</a>}
              {gift.givenByGuestId && guestName(gift.givenByGuestId) && <p className="mt-3 text-xs text-muted-foreground">{t('gifts.givenBy')}: {guestName(gift.givenByGuestId)}</p>}
              {gift.dateReceived && <p className="text-xs text-muted-foreground">Recebido: {new Date(gift.dateReceived).toLocaleDateString('pt-PT')}</p>}
              <div className="mt-4">
                <Select value={gift.status} onValueChange={(v) => updateGift.mutate({ id: gift.id, patch: { status: v as GiftStatus } })}>
                  <SelectTrigger className="h-9 rounded-lg text-xs"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {(Object.keys(statusConfig) as GiftStatus[]).map((s) => <SelectItem key={s} value={s}>{statusConfig[s].label}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <AddGiftDialog open={dialogOpen} onOpenChange={setDialogOpen} onCreate={(input) => createGift.mutate(input)} />
    </div>
  );
}

function AddGiftDialog({ open, onOpenChange, onCreate }: { open: boolean; onOpenChange: (v: boolean) => void; onCreate: (input: import('@/types/gift').GiftInput) => void }) {
  const { t } = useTranslation();
  const [form, setForm] = useState({ itemName: '', store: '', link: '', estimatedPrice: 0, isPublic: true });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onCreate({ ...form, link: form.link || null, status: 'available', givenByGuestId: null, dateReceived: null });
    setForm({ itemName: '', store: '', link: '', estimatedPrice: 0, isPublic: true });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader><DialogTitle className="font-serif text-3xl">{t('gifts.add')}</DialogTitle></DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div><Label>{t('gifts.itemName')}</Label><Input value={form.itemName} onChange={(e) => setForm({ ...form, itemName: e.target.value })} required className="mt-1.5" /></div>
          <div><Label>{t('gifts.store')}</Label><Input value={form.store} onChange={(e) => setForm({ ...form, store: e.target.value })} required className="mt-1.5" /></div>
          <div><Label>{t('gifts.link')}</Label><Input value={form.link} onChange={(e) => setForm({ ...form, link: e.target.value })} placeholder="https://..." className="mt-1.5" /></div>
          <div><Label>{t('gifts.estimatedPrice')} (€)</Label><Input type="number" value={form.estimatedPrice} onChange={(e) => setForm({ ...form, estimatedPrice: Number(e.target.value) })} className="mt-1.5" /></div>
          <div className="flex items-center gap-3"><Switch checked={form.isPublic} onCheckedChange={(v) => setForm({ ...form, isPublic: v })} /><Label>{t('gifts.publicVisibility')}</Label></div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>{t('common.cancel')}</Button>
            <Button type="submit">{t('common.save')}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
