'use client'

import { useState, useEffect } from 'react';
import { Card, CardContent } from './ui/card';
import { Lightbulb, CheckCircle } from 'lucide-react';

interface AICoachProps {
  question: string;
  questionType: string;
  enabled: boolean;
}

export function AICoach({ question, questionType, enabled }: AICoachProps) {
  const [hints, setHints] = useState<string[]>([]);
  
  useEffect(() => {
    if (!enabled || !question) {
      setHints([]);
      return;
    }
    
    // 질문 타입별 힌트 제공
    const generateHints = () => {
      const newHints: string[] = [];
      
      if (questionType === '자발성추궁' || question.includes('자발적')) {
        newHints.push('자발적인 동기를 명확히 설명하세요');
        newHints.push('추천/지시였더라도 → 자발적 몰입 과정 강조');
      }
      
      if (questionType === '근거요구' || question.includes('통계') || question.includes('자료')) {
        newHints.push('객관적 근거를 제시하세요 (통계, 자료, 연구)');
        newHints.push('자료가 없다면 왜 조사하지 못했는지 솔직하게');
      }
      
      if (questionType === '개념확장' || question.includes('차이')) {
        newHints.push('두 개념의 정의부터 명확히 구분하세요');
        newHints.push('정의 → 차이점 → 구체적 예시 순서로');
      }
      
      if (question.includes('구체적') || question.includes('어떻게')) {
        newHints.push('추상적 표현을 피하세요 ("다양한", "여러" 등)');
        newHints.push('숫자, 고유명사, 사례를 사용하세요');
      }
      
      if (question.includes('왜') || question.includes('이유')) {
        newHints.push('결론을 먼저 말한 후 이유를 설명하세요');
      }
      
      if (question.includes('다른') || question.includes('또')) {
        newHints.push('자소서에 쓴 것 외 다른 경험을 요구하고 있어요');
        newHints.push('준비했던 것과 유사한 경험을 떠올려보세요');
      }
      
      // 항상 포함
      newHints.push('💡 두괄식: 결론 → 근거 → 예시 → 마무리');
      
      setHints(newHints);
    };
    
    generateHints();
  }, [question, questionType, enabled]);
  
  if (!enabled || hints.length === 0) return null;
  
  return (
    <Card className="mb-4 bg-yellow-900/20 border-yellow-700/50">
      <CardContent className="p-3">
        <div className="flex items-center gap-2 mb-2">
          <Lightbulb className="h-4 w-4 text-yellow-400" />
          <span className="text-sm font-semibold text-yellow-400">AI 코치 힌트</span>
        </div>
        <ul className="space-y-1">
          {hints.map((hint, i) => (
            <li key={i} className="text-xs text-slate-300 flex items-start gap-2">
              <CheckCircle className="h-3 w-3 mt-0.5 text-yellow-400 flex-shrink-0" />
              <span>{hint}</span>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}

