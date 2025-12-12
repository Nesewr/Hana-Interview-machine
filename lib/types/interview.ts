export interface QuestionContext {
  depth: number; // 0: 본질문, 1-4: 꼬리질문 단계
  type: '압박' | '심층' | '꼬리' | '자발성추궁' | '근거요구' | '개념확장';
  parentQuestion?: string;
  studentAnswer?: string;
  weakPoints: string[];
  triggerKeywords: string[];
  topic: string;
  attackPoint?: string;
}

export interface AnswerAnalysis {
  weakPoints: {
    추상적표현: string[];
    근거부족: string[];
    모순점: string[];
    회피: boolean;
  };
  strengths: {
    구체성: number; // 1-10
    논리성: number;
    진정성: number;
    두괄식: boolean;
  };
  triggerWords: string[];
  shouldFollowUp: boolean;
  suggestedAttack: '자발성' | '근거' | '개념확장' | '극단상황' | null;
  followUpDepth: number; // 권장 깊이
}

export interface InterviewStrategy {
  mode: 'gentle' | 'normal' | 'aggressive';
  style: '1번방' | '2번방' | '랜덤';
  focus: '자소서중심' | '생기부중심' | '균형';
  
  currentTopicDepth: number;
  maxDepthPerTopic: number;
  
  attackPatterns: {
    자발성추궁: boolean;
    객관적근거요구: boolean;
    극단적상황적용: boolean;
    타경험요구: boolean;
    개념경계질문: boolean;
  };
}

export interface AdvancedFeedback {
  // 기존 점수
  기본점수: {
    답변_논리성: number;
    근거_충분성: number;
    질문_이해도: number;
    자기_성찰: number;
  };
  
  // 신규 평가
  고급평가: {
    꼬리질문대응력: number; // 1-10
    두괄식활용도: number;
    구체성평균: number;
    자발성입증: number;
    근거제시능력: number;
  };
  
  // 질문별 상세 분석
  질문별분석: Array<{
    question: string;
    depth: number;
    type: string;
    studentAnswer: string;
    점수: {
      구조: number;
      구체성: number;
      논리성: number;
    };
    평가: string;
    개선답변: string;
  }>;
  
  // 패턴 분석
  약점패턴: string[];
  강점패턴: string[];
  
  // 맞춤형 조언
  다음면접전략: {
    집중연습주제: string[];
    회피패턴: string[];
    개선방법: string[];
  };
}

