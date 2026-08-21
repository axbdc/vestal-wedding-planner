export type VendorCategory =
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
  | 'other';

export type VendorStatus =
  | 'researching'
  | 'contacted'
  | 'quoted'
  | 'booked'
  | 'paid';

export interface Vendor {
  id: string;
  weddingId: string;
  name: string;
  category: VendorCategory;
  status: VendorStatus;
  quotedPrice: number;
  depositPaid: number;
  contactEmail: string;
  contactPhone: string;
  website: string | null;
  instagram: string | null;
  contractFileName: string | null;
  notes: string;
  createdAt: string;
}

export interface VendorInput {
  name: string;
  category: VendorCategory;
  status: VendorStatus;
  quotedPrice: number;
  depositPaid: number;
  contactEmail: string;
  contactPhone: string;
  website: string | null;
  instagram: string | null;
  contractFileName: string | null;
  notes: string;
}
