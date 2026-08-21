export type TodoPhase =
  | 'phase12Months'
  | 'phase9to12'
  | 'phase6to9'
  | 'phase3to6'
  | 'phase1to3'
  | 'phaseLastMonth'
  | 'phaseWeddingWeek'
  | 'phaseDayBefore'
  | 'phaseDayOf';

export type Assignee = 'bride' | 'groom' | 'both' | 'vendor' | 'planner';

export interface TodoTask {
  id: string;
  weddingId: string;
  title: string;
  description: string;
  category: string;
  assignee: Assignee;
  dueDate: string;
  done: boolean;
  phase: TodoPhase;
}

export interface TodoTaskInput {
  title: string;
  description: string;
  category: string;
  assignee: Assignee;
  dueDate: string;
  done: boolean;
  phase: TodoPhase;
}
