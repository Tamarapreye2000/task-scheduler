
export type Priority = 'Low' | 'Medium' | 'High';

export interface Member {
  id: string;
  name: string;
  skills: string[];
  availability: number; // Hours per day
}

export interface Task {
  id: string;
  title: string;
  description: string;
  priority: Priority;
  estimatedHours: number;
  requiredSkills: string[];
}

export interface Assignment {
  memberId: string;
  taskId: string;
  reasoning: string;
}

export interface Schedule {
  assignments: Assignment[];
  summary: string;
}
