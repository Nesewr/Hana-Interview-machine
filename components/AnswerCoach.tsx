'use client'

import { useState, useEffect } from 'react';
import { analyzeAnswerStructure, AnswerStructure } from '@/lib/ai/structure-analyzer';
import { CheckCircle2, AlertCircle, Lightbulb } from 'lucide-react';
import { Card, CardContent } from './ui/card';
import { Badge } from './ui/badge';

interface AnswerCoachProps {
  answer: string;
  enabled: boolean;
}

export function AnswerCoach({ answer, enabled }: AnswerCoachProps) {
  const [analysis, setAnalysis] = useState<AnswerStructure | null>(null);
  
  useEffect(() => {
    if (!enabled || !answer || answer.length < 20) {
      setAnalysis(null);
      return;
    }
    
    const timer = setTimeout(() => {
      const result = analyzeAnswerStructure(answer);
      setAnalysis(result);
    }, 800); // 디바운싱
    
    return () => clearTimeout(timer);
  }, [answer, enabled]);
  
  if (!analysis || !enabled) return null;
  
  return (
    <Card className="mt-4 bg-blue-900/20 border-blue-700/50 animate-in slide-in-from-bottom-2">
      <CardContent className="p-4">
        <div className="flex items-center gap-2 mb-3">
          <Lightbulb className="h-5 w-5 text-yellow-400" />
          <span className="font-semibold text-white">실시간 코칭</span>
        </div>
        
        {/* 체크리스트 */}
        <div className="space-y-2 mb-4">
          <div className="flex items-center gap-2">
            {analysis.has결론first ? (
              <CheckCircle2 className="h-4 w-4 text-green-400 flex-shrink-0" />
            ) : (
              <AlertCircle className="h-4 w-4 text-red-400 flex-shrink-0" />
            )}
            <span className="text-sm text-slate-300">
              {analysis.has결론first ? '✓ 결론 먼저 제시' : '결론을 먼저 말하세요'}
            </span>
          </div>
          
          <div className="flex items-center gap-2">
            {analysis.has근거 ? (
              <CheckCircle2 className="h-4 w-4 text-green-400 flex-shrink-0" />
            ) : (
              <AlertCircle className="h-4 w-4 text-red-400 flex-shrink-0" />
            )}
            <span className="text-sm text-slate-300">
              {analysis.has근거 ? '✓ 근거 제시' : '왜 그런지 이유 추가'}
            </span>
          </div>
          
          <div className="flex items-center gap-2">
            {analysis.score.구체성 >= 5 ? (
              <CheckCircle2 className="h-4 w-4 text-green-400 flex-shrink-0" />
            ) : (
              <AlertCircle className="h-4 w-4 text-red-400 flex-shrink-0" />
            )}
            <span className="text-sm text-slate-300">
              구체성: {analysis.score.구체성}/10
              {analysis.구체적요소.숫자.length > 0 && (
                <span className="ml-2 text-xs text-green-400">
                  (숫자 {analysis.구체적요소.숫자.length}개)
                </span>
              )}
            </span>
          </div>
        </div>
        
        {/* 점수 표시 */}
        <div className="flex flex-wrap gap-2 mb-3">
          <Badge 
            variant={analysis.score.구조 >= 7 ? 'default' : 'destructive'}
            className="text-xs"
          >
            구조 {analysis.score.구조}/10
          </Badge>
          <Badge 
            variant={analysis.score.구체성 >= 7 ? 'default' : 'destructive'}
            className="text-xs"
          >
            구체성 {analysis.score.구체성}/10
          </Badge>
          <Badge 
            variant={analysis.score.논리성 >= 7 ? 'default' : 'destructive'}
            className="text-xs"
          >
            논리성 {analysis.score.논리성}/10
          </Badge>
        </div>
        
        {/* 개선 제안 */}
        {analysis.suggestions.length > 0 && (
          <div className="bg-slate-800/70 rounded p-3 border border-slate-700">
            <p className="text-xs text-slate-400 mb-2 font-semibold">개선 제안:</p>
            <div className="space-y-1">
              {analysis.suggestions.map((s, i) => (
                <p key={i} className="text-xs text-slate-300 leading-relaxed">
                  {s}
                </p>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

