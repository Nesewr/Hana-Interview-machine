import { openai, GPT_MODEL } from './openai';
import { AnswerAnalysis } from '../types/interview';

const ANALYSIS_PROMPT = `당신은 면접 답변 분석 전문가입니다.

학생의 답변을 분석하여 약점과 강점을 찾아내세요.

분석 기준:
1. 두괄식 구조 (결론 → 근거 → 예시)
2. 구체성 (숫자, 고유명사, 사례)
3. 논리성 (인과관계 명확성)
4. 진정성 (경험의 깊이)
5. 약점 (추상적 표현, 근거 부족, 모순, 회피)

꼬리질문 필요성 판단:
- 답변이 추상적이면 → "구체적으로?" 필요
- 근거 없는 주장이면 → "통계는?" 필요
- 자발성 의심되면 → "자발적이었어?" 필요
- 개념 언급했으면 → "다른 개념과 비교" 필요

JSON 형식으로 반환하세요:
{
  "weakPoints": {
    "추상적표현": ["표현1", "표현2"],
    "근거부족": ["주장1"],
    "모순점": [],
    "회피": false
  },
  "strengths": {
    "구체성": 7,
    "논리성": 8,
    "진정성": 6,
    "두괄식": true
  },
  "triggerWords": ["키워드1", "키워드2"],
  "shouldFollowUp": true,
  "suggestedAttack": "근거",
  "followUpDepth": 2
}`;

export async function analyzeAnswer(
  question: string,
  answer: string,
  context: string
): Promise<AnswerAnalysis> {
  try {
    console.log('[답변 분석] 시작:', answer.substring(0, 50) + '...');

    const completion = await openai.chat.completions.create({
      model: GPT_MODEL,
      messages: [
        { 
          role: 'system', 
          content: ANALYSIS_PROMPT 
        },
        { 
          role: 'user', 
          content: `질문: ${question}\n\n답변: ${answer}\n\n맥락: ${context.substring(0, 500)}...` 
        }
      ],
      temperature: 0.3,
      response_format: { type: 'json_object' }
    });

    const analysis = JSON.parse(completion.choices[0].message.content || '{}');
    
    console.log('[답변 분석] 완료 - 꼬리질문 필요:', analysis.shouldFollowUp);
    console.log('[답변 분석] 약점:', analysis.weakPoints);

    return analysis as AnswerAnalysis;
  } catch (error) {
    console.error('[답변 분석] 오류:', error);
    
    // 기본값 반환
    return {
      weakPoints: {
        추상적표현: [],
        근거부족: [],
        모순점: [],
        회피: false
      },
      strengths: {
        구체성: 5,
        논리성: 5,
        진정성: 5,
        두괄식: false
      },
      triggerWords: [],
      shouldFollowUp: false,
      suggestedAttack: null,
      followUpDepth: 0
    };
  }
}

