export interface Task {
  id: string;
  title: string;
  description: string;
  status: 'todo' | 'in_progress' | 'done';
  priority: 'low' | 'medium' | 'high';
  createdAt: string;
}

export interface Note {
  id: string;
  title: string;
  content: string;
  tag: string;
  updatedAt: string;
  isFavorite: boolean;
}

export interface FocusSession {
  durationMinutes: number;
  type: 'work' | 'break' | 'long_break';
  completedAt: string;
}
