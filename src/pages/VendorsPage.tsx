import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Plus, Mail, Phone, Globe, Instagram, FileText, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { useWedding } from '@/contexts/WeddingContext';
import { useVendors, useCreateVendor, useUpdateVendor, useDeleteVendor } from '@/hooks/useVendors';
import { PageTitle, formatCurrency } from '@/components/shared';
import type { Vendor, VendorCategory, VendorStatus } from '@/types/vendor';

const statusColors: Record<VendorStatus, string> = {
  researching: 'bg-muted text-muted-foreground',
  contacted: 'bg-primary/15 text-primary',
  quoted: 'bg-warning/20 text-[#8b622d]',
  booked: 'bg-success/15 text-success',
  paid: 'bg-success text-success-foreground',
};

export default function VendorsPage() {
  const { t } = useTranslation();
  const { weddingId } = useWedding();
  const { data: vendors = [] } = useVendors(weddingId);
  const createVendor = useCreateVendor(weddingId);
  const updateVendor = useUpdateVendor(weddingId);
  const deleteVendor = useDeleteVendor(weddingId);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [filter, setFilter] = useState<string>('all');

  const filtered = filter === 'all' ? vendors : vendors.filter((v) => v.category === filter);
  const totalQuoted = vendors.reduce((s, v) => s + v.quotedPrice, 0);
  const totalDeposit = vendors.reduce((s, v) => s + v.depositPaid, 0);

  const categories: VendorCategory[] = ['venue', 'catering', 'photography', 'video', 'music', 'florist', 'baker', 'attire', 'rings', 'stationery', 'decor', 'transport', 'beauty', 'officiant', 'other'];

  return (
    <div className="animate-fade-in">
      <PageTitle
        eyebrow={t('nav.vendors')}
        title={t('vendors.title')}
        description={`${vendors.length} fornecedores · ${formatCurrency(totalQuoted)} total · ${formatCurrency(totalDeposit)} sinais pagos`}
        action={
          <Button className="rounded-full" onClick={() => setDialogOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />{t('vendors.add')}
          </Button>
        }
      />

      <div className="mb-6 flex flex-wrap gap-2">
        <button onClick={() => setFilter('all')} className={`rounded-full px-4 py-1.5 text-xs font-medium transition ${filter === 'all' ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground hover:bg-primary/10'}`}>Todos</button>
        {categories.map((cat) => (
          <button key={cat} onClick={() => setFilter(cat)} className={`rounded-full px-4 py-1.5 text-xs font-medium transition ${filter === cat ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground hover:bg-primary/10'}`}>{t(`vendors.${cat}`)}</button>
        ))}
      </div>

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map((vendor) => (
          <VendorCard key={vendor.id} vendor={vendor} onUpdate={(patch) => updateVendor.mutate({ id: vendor.id, patch })} onDelete={() => deleteVendor.mutate(vendor.id)} />
        ))}
      </div>

      <AddVendorDialog open={dialogOpen} onOpenChange={setDialogOpen} onCreate={(input) => createVendor.mutate(input)} />
    </div>
  );
}

function VendorCard({ vendor, onUpdate, onDelete }: { vendor: Vendor; onUpdate: (patch: Partial<Vendor>) => void; onDelete: () => void }) {
  const { t } = useTranslation();
  const balance = vendor.quotedPrice - vendor.depositPaid;
  return (
    <Card className="border-border/70 shadow-soft transition hover:shadow-card">
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div>
            <Badge className={`border-0 ${statusColors[vendor.status]}`}>{t(`vendors.${vendor.status}`)}</Badge>
            <h3 className="mt-3 font-serif text-3xl">{vendor.name}</h3>
            <p className="mt-1 text-xs uppercase tracking-wider text-muted-foreground">{t(`vendors.${vendor.category}`)}</p>
          </div>
          <button onClick={onDelete} className="rounded-lg p-1.5 text-muted-foreground transition hover:bg-destructive/10 hover:text-destructive"><X className="h-4 w-4" /></button>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3 text-sm">
          <div className="rounded-xl bg-muted/40 p-3"><p className="text-[10px] uppercase tracking-wider text-muted-foreground">{t('vendors.quotedPrice')}</p><p className="mt-1 font-serif text-2xl">{formatCurrency(vendor.quotedPrice)}</p></div>
          <div className="rounded-xl bg-muted/40 p-3"><p className="text-[10px] uppercase tracking-wider text-muted-foreground">{t('vendors.balanceDue')}</p><p className="mt-1 font-serif text-2xl">{formatCurrency(balance)}</p></div>
        </div>

        <div className="mt-5 space-y-2 border-t border-border/60 pt-4">
          {vendor.contactEmail && <a href={`mailto:${vendor.contactEmail}`} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"><Mail className="h-3.5 w-3.5" />{vendor.contactEmail}</a>}
          {vendor.contactPhone && <p className="flex items-center gap-2 text-sm text-muted-foreground"><Phone className="h-3.5 w-3.5" />{vendor.contactPhone}</p>}
          {vendor.website && <a href={vendor.website} target="_blank" rel="noreferrer" className="flex items-center gap-2 text-sm text-primary hover:underline"><Globe className="h-3.5 w-3.5" />{vendor.website.replace('https://', '')}</a>}
          {vendor.instagram && <p className="flex items-center gap-2 text-sm text-muted-foreground"><Instagram className="h-3.5 w-3.5" />{vendor.instagram}</p>}
          {vendor.contractFileName && <p className="flex items-center gap-2 text-sm text-muted-foreground"><FileText className="h-3.5 w-3.5" />{vendor.contractFileName}</p>}
        </div>

        {vendor.notes && <p className="mt-4 rounded-xl bg-muted/30 p-3 text-xs leading-5 text-muted-foreground">{vendor.notes}</p>}

        <div className="mt-4">
          <Select value={vendor.status} onValueChange={(value) => onUpdate({ status: value as VendorStatus })}>
            <SelectTrigger className="h-9 rounded-lg text-xs"><SelectValue /></SelectTrigger>
            <SelectContent>
              {(['researching', 'contacted', 'quoted', 'booked', 'paid'] as VendorStatus[]).map((s) => (
                <SelectItem key={s} value={s}>{t(`vendors.${s}`)}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </CardContent>
    </Card>
  );
}

function AddVendorDialog({ open, onOpenChange, onCreate }: { open: boolean; onOpenChange: (v: boolean) => void; onCreate: (input: import('@/types/vendor').VendorInput) => void }) {
  const { t } = useTranslation();
  const [form, setForm] = useState({
    name: '', category: 'venue' as VendorCategory, status: 'researching' as VendorStatus,
    quotedPrice: 0, depositPaid: 0, contactEmail: '', contactPhone: '',
    website: '', instagram: '', notes: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onCreate({
      ...form,
      website: form.website || null,
      instagram: form.instagram || null,
      contractFileName: null,
    });
    setForm({ name: '', category: 'venue', status: 'researching', quotedPrice: 0, depositPaid: 0, contactEmail: '', contactPhone: '', website: '', instagram: '', notes: '' });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader><DialogTitle className="font-serif text-3xl">{t('vendors.add')}</DialogTitle></DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div><Label>Nome</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required className="mt-1.5" /></div>
          <div className="grid grid-cols-2 gap-4">
            <div><Label>Categoria</Label><Select value={form.category} onValueChange={(v) => setForm({ ...form, category: v as VendorCategory })}><SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger><SelectContent>
              {(['venue', 'catering', 'photography', 'video', 'music', 'florist', 'baker', 'attire', 'rings', 'stationery', 'decor', 'transport', 'beauty', 'officiant', 'other'] as VendorCategory[]).map((c) => <SelectItem key={c} value={c}>{t(`vendors.${c}`)}</SelectItem>)}
            </SelectContent></Select></div>
            <div><Label>Estado</Label><Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v as VendorStatus })}><SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger><SelectContent>
              {(['researching', 'contacted', 'quoted', 'booked', 'paid'] as VendorStatus[]).map((s) => <SelectItem key={s} value={s}>{t(`vendors.${s}`)}</SelectItem>)}
            </SelectContent></Select></div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div><Label>Preço proposto (€)</Label><Input type="number" value={form.quotedPrice} onChange={(e) => setForm({ ...form, quotedPrice: Number(e.target.value) })} className="mt-1.5" /></div>
            <div><Label>Sinal pago (€)</Label><Input type="number" value={form.depositPaid} onChange={(e) => setForm({ ...form, depositPaid: Number(e.target.value) })} className="mt-1.5" /></div>
          </div>
          <div><Label>Email</Label><Input type="email" value={form.contactEmail} onChange={(e) => setForm({ ...form, contactEmail: e.target.value })} className="mt-1.5" /></div>
          <div><Label>Telefone</Label><Input value={form.contactPhone} onChange={(e) => setForm({ ...form, contactPhone: e.target.value })} className="mt-1.5" /></div>
          <div><Label>Notas</Label><Textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} className="mt-1.5" /></div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>{t('common.cancel')}</Button>
            <Button type="submit">{t('common.save')}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
