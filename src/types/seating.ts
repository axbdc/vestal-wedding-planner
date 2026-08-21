export type TableShape = 'round' | 'rectangular' | 'banquet';

export interface SeatingTable {
  id: string;
  weddingId: string;
  name: string;
  capacity: number;
  shape: TableShape;
  positionX: number;
  positionY: number;
  guestIds: string[];
}

export interface SeatingTableInput {
  name: string;
  capacity: number;
  shape: TableShape;
  positionX: number;
  positionY: number;
}
