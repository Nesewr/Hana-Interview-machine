export interface QuestionSeed {
  source: string;
  type: 'teacherComment' | 'claim' | 'activity' | 'book' | 'selfMotivation';
  attackVector: '자발성' | '근거' | '깊이' | '개념' | '경험확장';
  suggestedQuestion: string;
  priority: number; // 1-10
}

export interface ParsedDocument {
  type: '생활기록부' | '자기소개서';
  rawContent: string;
  
  // 생기부 전용
  teacherComments?: Array<{
    subject: string;
    comment: string;
    keywords: string[];
  }>;
  activities?: Array<{
    name: string;
    description: string;
    role: string;
  }>;
  books?: Array<{
    title: string;
    author?: string;
    context: string;
  }>;
  
  // 자소서 전용
  selfMotivations?: Array<{
    claim: string;
    evidence: string;
    weakness: string;
  }>;
  claims?: Array<{
    statement: string;
    hasEvidence: boolean;
    needsStatistics: boolean;
  }>;
  
  // 공통
  questionSeeds: QuestionSeed[];
  curiosityTriggers: Array<{
    text: string;
    reason: string;
    priority: number;
  }>;
}

