export interface AnswerStructure {
  has결론first: boolean;
  has근거: boolean;
  has구체적예시: boolean;
  has마무리: boolean;
  
  결론위치: number; // 0: 없음, 1: 첫문장, 2: 중간, 3: 끝
  
  score: {
    구조: number; // 1-10
    구체성: number;
    논리성: number;
  };
  
  구체적요소: {
    숫자: string[];
    고유명사: string[];
    사례: string[];
  };
  
  suggestions: string[];
}

export function analyzeAnswerStructure(answer: string): AnswerStructure {
  if (!answer || answer.length < 10) {
    return {
      has결론first: false,
      has근거: false,
      has구체적예시: false,
      has마무리: false,
      결론위치: 0,
      score: { 구조: 1, 구체성: 1, 논리성: 1 },
      구체적요소: { 숫자: [], 고유명사: [], 사례: [] },
      suggestions: ['답변을 입력해주세요']
    };
  }

  const sentences = answer.split(/[.!?]/).filter(s => s.trim().length > 0);
  
  // 결론 표현 패턴
  const 결론패턴 = /(^저는|^제 생각에는|^제가 생각하기에|라고 생각합니다|입니다$|였습니다$)/;
  const 근거패턴 = /(왜냐하면|이유는|때문에|그 이유는|첫째|둘째|먼저)/;
  const 예시패턴 = /(예를 들어|구체적으로|실제로|사례로|~에서|~때)/;
  
  const has결론first = sentences.length > 0 && 결론패턴.test(sentences[0]);
  const has근거 = 근거패턴.test(answer);
  const has구체적예시 = 예시패턴.test(answer);
  const has마무리 = sentences.length > 2;
  
  // 숫자, 고유명사 추출
  const 숫자 = answer.match(/\d+[개명번회년월일주시분초%명건차도]/g) || [];
  const 고유명사_패턴 = /[A-Z][a-z]+|[가-힣]{2,}(?:고등학교|대학교|대학|연구소|재판소|법원|위원회|부|청|센터)|(?:서울|부산|대구|인천|광주|대전|울산|세종|경기|강원|충북|충남|전북|전남|경북|경남|제주)/g;
  const 고유명사 = answer.match(고유명사_패턴) || [];
  
  const 구체성점수 = Math.min(10, (숫자.length * 2.5 + 고유명사.length * 1.5 + (has구체적예시 ? 3 : 0)));
  const 구조점수 = (has결론first ? 5 : 0) + (has근거 ? 3 : 0) + (has마무리 ? 2 : 0);
  const 논리점수 = has근거 ? (has구체적예시 ? 9 : 6) : 3;
  
  const suggestions: string[] = [];
  if (!has결론first) {
    suggestions.push('💡 결론을 먼저 말하세요 (두괄식)');
    suggestions.push('   예: "저는 ~라고 생각합니다"');
  }
  if (!has근거) {
    suggestions.push('💡 "왜 그렇게 생각하는지" 이유를 추가하세요');
  }
  if (구체성점수 < 5) {
    suggestions.push('💡 구체적인 숫자나 고유명사를 추가하세요');
    suggestions.push('   예: "3개의 프로젝트", "서울대학교 연구"');
  }
  if (!has구체적예시) {
    suggestions.push('💡 "예를 들어"로 구체적 사례를 들어보세요');
  }
  
  return {
    has결론first,
    has근거,
    has구체적예시,
    has마무리: sentences.length > 2,
    결론위치: has결론first ? 1 : 0,
    score: {
      구조: Math.round(구조점수),
      구체성: Math.round(구체성점수),
      논리성: 논리점수
    },
    구체적요소: {
      숫자,
      고유명사: 고유명사.slice(0, 5), // 최대 5개만
      사례: answer.match(/예를 들어[^.!?]{5,}/g) || []
    },
    suggestions
  };
}

