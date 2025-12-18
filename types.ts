
export interface StudyTopic {
  title: string;
}

export interface StudyDay {
  id: string;
  dayName: string;
  course: 'SQL' | 'PL/SQL' | 'APEX' | 'Final';
  topics: StudyTopic[];
  expectedOutput: string;
  source: string; 
  reference: string;
}

export interface ProgressState {
  completedDays: string[];
  completedTopics: Record<string, string[]>;
}

export interface GeminiResponse {
  explanation: string;
  exampleCode?: string;
  exercise?: string;
}
