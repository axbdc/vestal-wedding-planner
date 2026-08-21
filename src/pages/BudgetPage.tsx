import { useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Plus, X, CircleDollarSign, Wallet, PiggyBank, TrendingDown, FileDown, FileSpreadsheet } from 'lucide-react';
import { exportToExcel, exportToPDF } from '@/lib/export';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { useWedding } from '@/contexts/WeddingContext';
import { useBudgetItems, useCreateBudgetItem, useDeleteBudgetItem } from '@/hooks/useBudget';
import { PageTitle, StatCard, formatCurrency } from '@/components/shared';
import type { BudgetCategory, PaymentMethod } from '@/types/budget';

const categoryLabels: Record<BudgetCategory, string> = {
  venue: 'Local', catering: 'Catering', photography: 'Fotografia', video: 'Vídeo',
  music: 'Música', florist: 'Florista', baker: 'Pastelaria', attire: 'Vestuário',
  rings: 'Alianças', stationery: 'Papelaria', decor: 'Decoração', transport: 'Transporte',
  beauty: 'Beleza', officiant: 'Oficiante', other: 'Outro', honeymoon: 'Lua-de-mel',
  guestFavors: 'Lembranças', weddingAttireBride: 'Vestido da noiva',
  weddingAttireGroom: 'Fato do noivo', contingency: 'Imprevistos',
};

export default function BudgetPage() {
  const { t } = useTranslation();
  const { weddingId, wedding } = useWedding();
  const { data: items = [] } = useBudgetItems(weddingId);
  const createItem = useCreateBudgetItem(weddingId);
  const deleteItem = useDeleteBudgetItem(weddingId);
  const [dialogOpen, setDialogOpen] = useState(false);

  const exportRows = () => items.map((item) => ({
    Categoria: categoryLabels[item.category],
    Descrição: item.description,
    Previsto: item.estimated,
    Real: item.actual,
    Sinal: item.deposit,
    Saldo: item.balance,
    'Data de pagamento': item.paidDate ?? '',
    Método: item.paymentMethod ? t(`budget.${item.paymentMethod}`) : '',
  }));
  const coupleLabel = wedding.brideName || wedding.groomName ? `${wedding.brideName} & ${wedding.groomName}` : '';
  const handleExportExcel = () => exportToExcel('orcamento', 'Orçamento', exportRows());
  const handleExportPdf = () => exportToPDF('orcamento', t('budget.title'), coupleLabel, exportRows());

  const totalEstimated = items.reduce((s, i) => s + i.estimated, 0);
  const totalActual = items.reduce((s, i) => s + i.actual, 0);
  const totalDeposit = items.reduce((s, i) => s + i.deposit, 0);
  const totalBalance = items.reduce((s, i) => s + i.balance, 0);

  const byCategory = useMemo(() => {
    const map = new Map<BudgetCategory, { items: typeof items; estimated: number; actual: number }>();
    for (const item of items) {
      const entry = map.get(item.category) ?? { items: [], estimated: 0, actual: 0 };
      entry.items.push(item);
      entry.estimated += item.estimated;
      entry.actual += item.actual;
      map.set(item.category, entry);
    }
    return Array.from(map.entries()).sort((a, b) => b[1].actual - a[1].actual);
  }, [items]);

  return (
    <div className="animate-fade-in">
      <PageTitle
        eyebrow={t('nav.budget')}
        title={t('budget.title')}
        action={<div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" className="rounded-full" onClick={handleExportPdf} disabled={!items.length}><FileDown className="mr-2 h-4 w-4" />{t('common.exportPdf')}</Button>
          <Button variant="outline" size="sm" className="rounded-full" onClick={handleExportExcel} disabled={!items.length}><FileSpreadsheet className="mr-2 h-4 w-4" />{t('common.exportExcel')}</Button>
          <Button className="rounded-full" onClick={() => setDialogOpen(true)}><Plus className="mr-2 h-4 w-4" />{t('budget.addItem')}</Button>
        </div>}
      />

      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={CircleDollarSign} label={t('budget.totalBudget')} value={formatCurrency(totalEstimated)} detail="Orçamento previsto" />
        <StatCard icon={Wallet} label={t('budget.totalSpent')} value={formatCurrency(totalActual)} detail={`${items.filter((i) => i.actual > 0).length} itens pagos`} />
        <StatCard icon={PiggyBank} label="Sinais pagos" value={formatCurrency(totalDeposit)} detail="Total de sinais" />
        <StatCard icon={TrendingDown} label={t('budget.totalRemaining')} value={formatCurrency(totalBalance)} detail="Saldo em falta" />
      </div>

      <Card className="mb-6 border-border/70 shadow-soft">
        <CardContent className="p-5">
          <div className="mb-3 flex items-center justify-between text-sm">
            <span className="font-medium">Progresso do orçamento</span>
            <span className="text-muted-foreground">{totalEstimated ? Math.round(totalActual / totalEstimated * 100) : 0}%</span>
          </div>
          <Progress value={totalEstimated ? totalActual / totalEstimated * 100 : 0} className="h-3" />
        </CardContent>
      </Card>

      <div className="space-y-5">
        {byCategory.map(([category, data]) => (
          <Card key={category} className="border-border/70 shadow-soft">
            <CardHeader className="flex-row items-center justify-between">
              <CardTitle className="font-serif text-3xl">{categoryLabels[category]}</CardTitle>
              <div className="flex gap-4 text-sm">
                <span className="text-muted-foreground">Previsto: <span className="font-medium text-foreground">{formatCurrency(data.estimated)}</span></span>
                <span className="text-muted-foreground">Real: <span className="font-medium text-foreground">{formatCurrency(data.actual)}</span></span>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {data.items.map((item) => (
                  <div key={item.id} className="flex items-center justify-between rounded-xl border border-border/50 p-3 transition hover:bg-muted/30">
                    <div className="flex-1">
                      <p className="text-sm font-medium">{item.description}</p>
                      <div className="mt-1 flex flex-wrap gap-2 text-xs text-muted-foreground">
                        <span>Previsto: {formatCurrency(item.estimated)}</span>
                        <span>·</span>
                        <span>Real: {formatCurrency(item.actual)}</span>
                        <span>·</span>
                        <span>Sinal: {formatCurrency(item.deposit)}</span>
                        {item.balance > 0 && <><span>·</span><Badge className="border-0 bg-warning/20 text-[#8b622d]">Saldo: {formatCurrency(item.balance)}</Badge></>}
                        {item.paidDate && <><span>·</span><span>Pago: {new Date(item.paidDate).toLocaleDateString('pt-PT')}</span></>}
                      </div>
                    </div>
                    <button onClick={() => deleteItem.mutate(item.id)} className="ml-3 rounded-lg p-1.5 text-muted-foreground transition hover:bg-destructive/10 hover:text-destructive"><X className="h-4 w-4" /></button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <AddBudgetDialog open={dialogOpen} onOpenChange={setDialogOpen} onCreate={(input) => createItem.mutate(input)} />
    </div>
  );
}

function AddBudgetDialog({ open, onOpenChange, onCreate }: { open: boolean; onOpenChange: (v: boolean) => void; onCreate: (input: import('@/types/budget').BudgetItemInput) => void }) {
  const { t } = useTranslation();
  const [form, setForm] = useState({ category: 'venue' as BudgetCategory, description: '', estimated: 0, actual: 0, deposit: 0, paymentMethod: 'bankTransfer' as PaymentMethod, notes: '' });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onCreate({ ...form, vendorId: null, balance: form.actual - form.deposit, paidDate: form.actual > 0 ? new Date().toISOString().split('T')[0] : null, paymentMethod: form.actual > 0 ? form.paymentMethod : null });
    setForm({ category: 'venue', description: '', estimated: 0, actual: 0, deposit: 0, paymentMethod: 'bankTransfer', notes: '' });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader><DialogTitle className="font-serif text-3xl">{t('budget.addItem')}</DialogTitle></DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div><Label>Descrição</Label><Input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} required className="mt-1.5" /></div>
          <div><Label>Categoria</Label><Select value={form.category} onValueChange={(v) => setForm({ ...form, category: v as BudgetCategory })}><SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger><SelectContent>
            {(Object.keys(categoryLabels) as BudgetCategory[]).map((c) => <SelectItem key={c} value={c}>{categoryLabels[c]}</SelectItem>)}
          </SelectContent></Select></div>
          <div className="grid grid-cols-3 gap-4">
            <div><Label>Previsto (€)</Label><Input type="number" value={form.estimated} onChange={(e) => setForm({ ...form, estimated: Number(e.target.value) })} className="mt-1.5" /></div>
            <div><Label>Real (€)</Label><Input type="number" value={form.actual} onChange={(e) => setForm({ ...form, actual: Number(e.target.value) })} className="mt-1.5" /></div>
            <div><Label>Sinal (€)</Label><Input type="number" value={form.deposit} onChange={(e) => setForm({ ...form, deposit: Number(e.target.value) })} className="mt-1.5" /></div>
          </div>
          <div><Label>Método de pagamento</Label><Select value={form.paymentMethod} onValueChange={(v) => setForm({ ...form, paymentMethod: v as PaymentMethod })}><SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger><SelectContent>
            {(['cash', 'bankTransfer', 'card', 'mbWay', 'other'] as PaymentMethod[]).map((m) => <SelectItem key={m} value={m}>{t(`budget.${m}`)}</SelectItem>)}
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
