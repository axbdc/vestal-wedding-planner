export type BudgetCategory =
  | 'venue'
  | 'catering'
  | 'photography'
  | 'video'
  | 'music'
  | 'florist'
  | 'baker'
  | 'attire'
  | 'rings'
  | 'stationery'
  | 'decor'
  | 'transport'
  | 'beauty'
  | 'officiant'
  | 'other'
  | 'honeymoon'
  | 'guestFavors'
  | 'weddingAttireBride'
  | 'weddingAttireGroom'
  | 'contingency';

export type PaymentMethod = 'cash' | 'bankTransfer' | 'card' | 'mbWay' | 'other';

export interface BudgetItem {
  id: string;
  weddingId: string;
  category: BudgetCategory;
  description: string;
  vendorId: string | null;
  estimated: number;
  actual: number;
  deposit: number;
  balance: number;
  paidDate: string | null;
  paymentMethod: PaymentMethod | null;
  notes: string;
}

export interface BudgetItemInput {
  category: BudgetCategory;
  description: string;
  vendorId: string | null;
  estimated: number;
  actual: number;
  deposit: number;
  balance: number;
  paidDate: string | null;
  paymentMethod: PaymentMethod | null;
  notes: string;
}
