import { openai, GPT_MODEL } from './openai';
import { AdvancedFeedback } from '../types/interview';

const ADVANCED_FEEDBACK_PROMPT = `당신은 하나고 면접 분석 전문가입니다.

15분 면접의 전체 대화를 분석하여 상세 피드백을 제공하세요.

## 평가 기준

### 기본 점수 (1-10점)
1. 답변 논리성 - 논리적으로 일관되게 답변했는가
2. 근거 충분성 - 주장에 대한 근거를 충분히 제시했는가
3. 질문 이해도 - 질문의 의도를 정확히 파악했는가
4. 자기 성찰 - 경험에 대한 깊이 있는 성찰이 있는가

### 고급 평가 (1-10점)
1. **꼬리질문 대응력**
   - 3-4단계 꼬리질문에 얼마나 잘 대응했는가
   - 멘탈이 흔들리지 않고 일관되게 답변했는가
   
2. **두괄식 활용도**
   - 얼마나 자주 결론을 먼저 제시했는가
   - 답변 구조가 명확했는가
   
3. **구체성 평균**
   - 숫자, 고유명사, 구체적 사례 사용 빈도
   - 추상적 표현 vs 구체적 표현 비율
   
4. **자발성 입증**
   - 자발성 추궁 질문에 설득력 있게 답변했는가
   - 주도적인 태도를 보여주었는가
   
5. **근거 제시 능력**
   - 통계, 자료, 객관적 근거 제시 여부
   - 주장에 대한 뒷받침이 충분했는가

### 질문별 상세 분석
각 질문-답변 쌍에 대해:
- 구조, 구체성, 논리성 점수 (1-10)
- 평가 코멘트
- 더 나은 답변 예시: **1분 분량(400-500자), 반드시 충분히 길게 작성**
  * 첫 문장: 명확하고 구체적인 결론
  * 근거 1: 구체적 숫자/통계 포함
  * 근거 2: 고유명사와 실제 사례
  * 근거 3: 추가 경험이나 데이터
  * 실제 사례: 2개 이상의 구체적 에피소드
  * 성찰: 배운 점과 성장 과정
  * 마무리: 의미 있는 결론

### 패턴 분석
- 반복되는 약점 (예: "추상적 표현 과다", "근거 부족")
- 강점 패턴 (예: "구체적 사례 제시", "논리적 전개")

### 다음 면접 전략
- 집중 연습이 필요한 주제
- 회피하는 질문 유형 파악
- 구체적인 개선 방법 3가지

JSON 형식으로 반환하세요:
{
  "기본점수": {
    "답변_논리성": 8,
    "근거_충분성": 7,
    "질문_이해도": 9,
    "자기_성찰": 6
  },
  "고급평가": {
    "꼬리질문대응력": 7,
    "두괄식활용도": 8,
    "구체성평균": 6,
    "자발성입증": 7,
    "근거제시능력": 5
  },
  "질문별분석": [
    {
      "question": "질문",
      "depth": 0,
      "type": "심층",
      "studentAnswer": "답변",
      "점수": {"구조": 8, "구체성": 6, "논리성": 7},
      "평가": "평가 내용",
      "개선답변": "모범 답변 (1분 분량, 400-500자, 반드시 충분히 길게 작성. 구조: ①결론→②근거1(숫자)→③근거2(고유명사)→④근거3(데이터)→⑤사례1→⑥사례2→⑦성찰→⑧마무리)"
    }
  ],
  "약점패턴": ["패턴1", "패턴2"],
  "강점패턴": ["패턴1", "패턴2"],
  "다음면접전략": {
    "집중연습주제": ["주제1", "주제2"],
    "회피패턴": ["패턴1"],
    "개선방법": ["방법1", "방법2", "방법3"]
  }
}`;

export async function generateAdvancedFeedback(
  transcript: any[],
  answerQuality: any[]
): Promise<AdvancedFeedback> {
  try {
    console.log('[고급 피드백] 생성 시작');
    console.log(`[고급 피드백] 대화: ${transcript.length}개, 답변 품질: ${answerQuality.length}개`);

    const conversation = transcript
      .filter((msg: any) => msg.role !== 'system')
      .map((msg: any) => {
        const role = msg.role === 'assistant' ? '면접관' : '학생';
        const content = typeof msg.content === 'string' ? msg.content : JSON.stringify(msg.content);
        const depth = msg.depth > 0 ? ` [꼬리질문 ${msg.depth}단계]` : '';
        const type = msg.type ? ` (${msg.type})` : '';
        return `${role}${depth}${type}: ${content}`;
      })
      .join('\n\n');

    const completion = await openai.chat.completions.create({
      model: GPT_MODEL,
      messages: [
        { role: 'system', content: ADVANCED_FEEDBACK_PROMPT },
        { 
          role: 'user', 
          content: `대화 내역:\n${conversation}\n\n답변 품질 데이터:\n${JSON.stringify(answerQuality, null, 2)}` 
        }
      ],
      temperature: 0.5,
      response_format: { type: 'json_object' }
    });

    const feedback = JSON.parse(completion.choices[0].message.content || '{}');

    console.log('[고급 피드백] 생성 완료');

    return feedback as AdvancedFeedback;
  } catch (error) {
    console.error('[고급 피드백] 오류:', error);
    throw new Error('피드백 생성에 실패했습니다.');
  }
}

