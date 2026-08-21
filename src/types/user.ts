export interface User {
  id: string;
  name: string;
  email: string;
  avatar: string | null;
  brideName?: string;
  groomName?: string;
  weddingDate?: string;
}
