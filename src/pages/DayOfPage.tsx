import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Plus, X, MapPin, User, Printer } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { useWedding } from '@/contexts/WeddingContext';
import { useDayOfSlots, useCreateSlot, useDeleteSlot } from '@/hooks/useDayOf';
import { PageTitle } from '@/components/shared';

export default function DayOfPage() {
  const { t } = useTranslation();
  const { weddingId } = useWedding();
  const { data: slots = [] } = useDayOfSlots(weddingId);
  const createSlot = useCreateSlot(weddingId);
  const deleteSlot = useDeleteSlot(weddingId);
  const [dialogOpen, setDialogOpen] = useState(false);
  const sorted = [...slots].sort((a, b) => a.time.localeCompare(b.time));

  return (
    <div className="animate-fade-in">
      <PageTitle
        eyebrow={t('nav.dayOf')}
        title={t('dayOf.title')}
        description={`${sorted.length} horários programados`}
        action={
          <div className="flex gap-2">
            <Button variant="outline" className="rounded-full" onClick={() => window.print()}><Printer className="mr-2 h-4 w-4" />{t('dayOf.printView')}</Button>
            <Button className="rounded-full" onClick={() => setDialogOpen(true)}><Plus className="mr-2 h-4 w-4" />{t('dayOf.addSlot')}</Button>
          </div>
        }
      />

      <div className="relative">
        <div className="absolute left-[27px] top-2 bottom-2 w-px bg-border sm:left-[31px]" />
        <div className="space-y-4">
          {sorted.map((slot) => (
            <div key={slot.id} className="relative flex gap-4 sm:gap-6">
              <div className="relative z-10 flex h-14 w-14 shrink-0 items-center justify-center rounded-full border-4 border-background bg-primary text-primary-foreground shadow-soft sm:h-16 sm:w-16">
                <span className="font-serif text-sm font-semibold sm:text-base">{slot.time}</span>
              </div>
              <Card className="flex-1 border-border/70 shadow-soft transition hover:shadow-card">
                <CardContent className="p-5">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="font-serif text-2xl">{slot.activity}</h3>
                      <div className="mt-2 flex flex-wrap gap-4 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5" />{slot.location}</span>
                        <span className="flex items-center gap-1.5"><User className="h-3.5 w-3.5" />{slot.responsible}</span>
                      </div>
                      {slot.notes && <p className="mt-3 rounded-lg bg-muted/40 p-3 text-xs leading-5 text-muted-foreground">{slot.notes}</p>}
                    </div>
                    <button onClick={() => deleteSlot.mutate(slot.id)} className="ml-2 rounded-lg p-1 text-muted-foreground transition hover:bg-destructive/10 hover:text-destructive"><X className="h-4 w-4" /></button>
                  </div>
                </CardContent>
              </Card>
            </div>
          ))}
        </div>
      </div>

      <AddSlotDialog open={dialogOpen} onOpenChange={setDialogOpen} onCreate={(input) => createSlot.mutate(input)} />
    </div>
  );
}

function AddSlotDialog({ open, onOpenChange, onCreate }: { open: boolean; onOpenChange: (v: boolean) => void; onCreate: (input: import('@/types/dayOf').DayOfSlotInput) => void }) {
  const { t } = useTranslation();
  const [form, setForm] = useState({ time: '', activity: '', location: '', responsible: '', notes: '' });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onCreate(form);
    setForm({ time: '', activity: '', location: '', responsible: '', notes: '' });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader><DialogTitle className="font-serif text-3xl">{t('dayOf.addSlot')}</DialogTitle></DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div><Label>{t('dayOf.time')}</Label><Input type="time" value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })} required className="mt-1.5" /></div>
          <div><Label>{t('dayOf.activity')}</Label><Input value={form.activity} onChange={(e) => setForm({ ...form, activity: e.target.value })} required className="mt-1.5" /></div>
          <div><Label>{t('dayOf.location')}</Label><Input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} required className="mt-1.5" /></div>
          <div><Label>{t('dayOf.responsible')}</Label><Input value={form.responsible} onChange={(e) => setForm({ ...form, responsible: e.target.value })} required className="mt-1.5" /></div>
          <div><Label>{t('common.notes')}</Label><Textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} className="mt-1.5" /></div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>{t('common.cancel')}</Button>
            <Button type="submit">{t('common.save')}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
