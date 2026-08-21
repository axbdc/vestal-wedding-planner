export type Side = 'bride' | 'groom';
export type Relationship = 'family' | 'friend' | 'colleague' | 'other';
export type RSVPStatus = 'pending' | 'confirmed' | 'declined';
export type DietaryRestriction =
  | 'vegetarian'
  | 'vegan'
  | 'glutenFree'
  | 'lactoseFree'
  | 'nutAllergy'
  | 'other';

export interface Guest {
  id: string;
  weddingId: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  side: Side;
  relationship: Relationship;
  groupTag: string;
  isChild: boolean;
  plusOneAllowed: boolean;
  plusOneName: string | null;
  dietaryRestrictions: DietaryRestriction[];
  needsAccommodation: boolean;
  needsTransport: boolean;
  notes: string;
  rsvpStatus: RSVPStatus;
  rsvpDate: string | null;
  menuChoice: string | null;
  tableId: string | null;
  giftId: string | null;
}

export interface GuestInput {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  side: Side;
  relationship: Relationship;
  groupTag: string;
  isChild: boolean;
  plusOneAllowed: boolean;
  plusOneName: string | null;
  dietaryRestrictions: DietaryRestriction[];
  needsAccommodation: boolean;
  needsTransport: boolean;
  notes: string;
}
