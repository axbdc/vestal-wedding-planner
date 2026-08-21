export interface Wedding {
  id: string;
  slug: string;
  brideName: string;
  groomName: string;
  weddingDate: string;
  venue: string;
  cocktailTime: string;
  ceremonyTime: string;
  dinnerTime: string;
  expectedGuests: number;
  hashtag: string;
  menuOptions: string[];
  engagementDate: string;
}

export interface WeddingInput {
  brideName: string;
  groomName: string;
  weddingDate: string;
  venue: string;
  cocktailTime: string;
  ceremonyTime: string;
  dinnerTime: string;
  expectedGuests: number;
  hashtag: string;
  menuOptions: string[];
  engagementDate: string;
}
