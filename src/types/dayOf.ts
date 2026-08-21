export interface DayOfSlot {
  id: string;
  weddingId: string;
  time: string;
  activity: string;
  location: string;
  responsible: string;
  notes: string;
}

export interface DayOfSlotInput {
  time: string;
  activity: string;
  location: string;
  responsible: string;
  notes: string;
}
