import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Plus, X, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { useWedding } from '@/contexts/WeddingContext';
import { useTables, useCreateTable, useDeleteTable, useAssignGuest, useUnassignGuest } from '@/hooks/useSeating';
import { useGuests } from '@/hooks/useGuests';
import { PageTitle } from '@/components/shared';
import type { TableShape } from '@/types/seating';

export default function SeatingPage() {
  const { t } = useTranslation();
  const { weddingId } = useWedding();
  const { data: tables = [] } = useTables(weddingId);
  const { data: guests = [] } = useGuests(weddingId);
  const createTable = useCreateTable(weddingId);
  const deleteTable = useDeleteTable(weddingId);
  const assignGuest = useAssignGuest(weddingId);
  const unassignGuest = useUnassignGuest(weddingId);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedTable, setSelectedTable] = useState<string | null>(null);

  const assignedGuestIds = tables.flatMap((t) => t.guestIds);
  const unassignedGuests = guests.filter((g) => !assignedGuestIds.includes(g.id) && g.rsvpStatus === 'confirmed');

  const guestName = (id: string) => {
    const g = guests.find((x) => x.id === id);
    return g ? `${g.firstName} ${g.lastName}` : '';
  };

  return (
    <div className="animate-fade-in">
      <PageTitle
        eyebrow={t('nav.seating')}
        title={t('seating.title')}
        description={`${tables.length} mesas · ${assignedGuestIds.length} convidados atribuídos · ${unassignedGuests.length} por atribuir`}
        action={<Button className="rounded-full" onClick={() => setDialogOpen(true)}><Plus className="mr-2 h-4 w-4" />{t('seating.addTable')}</Button>}
      />

      {unassignedGuests.length > 0 && (
        <Card className="mb-6 border-border/70 shadow-soft">
          <CardContent className="p-5">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">{t('seating.unassigned')} ({unassignedGuests.length})</p>
            <div className="flex flex-wrap gap-2">
              {unassignedGuests.map((g) => (
                <button key={g.id} onClick={() => { if (selectedTable) { assignGuest.mutate({ tableId: selectedTable, guestId: g.id }); } }} className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${selectedTable ? 'border-primary bg-primary/10 text-primary hover:bg-primary/20' : 'border-border bg-muted text-muted-foreground'}`}>
                  {g.firstName} {g.lastName}
                </button>
              ))}
            </div>
            {selectedTable && <p className="mt-2 text-xs text-primary">A atribuir à mesa selecionada. Clique num convidado.</p>}
          </CardContent>
        </Card>
      )}

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {tables.map((table) => (
          <Card key={table.id} className={`border-border/70 shadow-soft transition ${selectedTable === table.id ? 'ring-2 ring-primary' : 'hover:shadow-card'}`}>
            <CardContent className="p-5" onClick={() => setSelectedTable(selectedTable === table.id ? null : table.id)}>
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-serif text-3xl">{table.name}</h3>
                  <p className="mt-1 text-xs uppercase tracking-wider text-muted-foreground">{t(`seating.${table.shape}`)} · {table.capacity} {t('seating.seats')}</p>
                </div>
                <button onClick={(e) => { e.stopPropagation(); deleteTable.mutate(table.id); }} className="rounded-lg p-1.5 text-muted-foreground transition hover:bg-destructive/10 hover:text-destructive"><X className="h-4 w-4" /></button>
              </div>
              <div className="mt-4 space-y-1.5">
                {table.guestIds.length === 0 ? (
                  <p className="py-4 text-center text-xs text-muted-foreground">Sem convidados atribuídos</p>
                ) : (
                  table.guestIds.map((gid) => (
                    <div key={gid} className="flex items-center justify-between rounded-lg bg-muted/40 px-3 py-2 text-sm">
                      <span>{guestName(gid)}</span>
                      <button onClick={(e) => { e.stopPropagation(); unassignGuest.mutate(gid); }} className="text-muted-foreground hover:text-destructive"><X className="h-3.5 w-3.5" /></button>
                    </div>
                  ))
                )}
              </div>
              <div className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
                <Users className="h-3.5 w-3.5" />
                {table.guestIds.length} / {table.capacity}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <AddTableDialog open={dialogOpen} onOpenChange={setDialogOpen} onCreate={(input) => createTable.mutate(input)} />
    </div>
  );
}

function AddTableDialog({ open, onOpenChange, onCreate }: { open: boolean; onOpenChange: (v: boolean) => void; onCreate: (input: import('@/types/seating').SeatingTableInput) => void }) {
  const { t } = useTranslation();
  const [name, setName] = useState('');
  const [capacity, setCapacity] = useState(8);
  const [shape, setShape] = useState<TableShape>('round');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onCreate({ name, capacity, shape, positionX: 100, positionY: 100 });
    setName(''); setCapacity(8); setShape('round');
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader><DialogTitle className="font-serif text-3xl">{t('seating.addTable')}</DialogTitle></DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div><Label>{t('seating.tableName')}</Label><Input value={name} onChange={(e) => setName(e.target.value)} required className="mt-1.5" /></div>
          <div><Label>{t('seating.capacity')}</Label><Input type="number" value={capacity} onChange={(e) => setCapacity(Number(e.target.value))} min={1} className="mt-1.5" /></div>
          <div><Label>{t('seating.shape')}</Label><Select value={shape} onValueChange={(v) => setShape(v as TableShape)}><SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger><SelectContent>
            {(['round', 'rectangular', 'banquet'] as TableShape[]).map((s) => <SelectItem key={s} value={s}>{t(`seating.${s}`)}</SelectItem>)}
          </SelectContent></Select></div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>{t('common.cancel')}</Button>
            <Button type="submit">{t('common.save')}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
