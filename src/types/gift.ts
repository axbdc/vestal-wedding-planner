export type GiftStatus = 'available' | 'reserved' | 'received' | 'thankYouSent';

export interface Gift {
  id: string;
  weddingId: string;
  itemName: string;
  link: string | null;
  store: string;
  estimatedPrice: number;
  status: GiftStatus;
  givenByGuestId: string | null;
  dateReceived: string | null;
  isPublic: boolean;
}

export interface GiftInput {
  itemName: string;
  link: string | null;
  store: string;
  estimatedPrice: number;
  status: GiftStatus;
  givenByGuestId: string | null;
  dateReceived: string | null;
  isPublic: boolean;
}
