import { openai, GPT_MODEL } from './openai';
import { QuestionContext, InterviewStrategy } from '../types/interview';
import { QuestionSeed } from '../types/document';
import { generateInterviewPrompt } from './advanced-prompts';

export async function generateFollowUpQuestion(
  context: QuestionContext,
  strategy: InterviewStrategy
): Promise<{
  question: string;
  type: string;
  depth: number;
  topic: string;
  attackPoint: string;
}> {
  try {
    console.log(`[꼬리질문 생성] 깊이 ${context.depth} → ${context.depth + 1}`);
    console.log('[꼬리질문 생성] 약점:', context.weakPoints);

    const systemPrompt = generateInterviewPrompt(context, strategy);

    const completion = await openai.chat.completions.create({
      model: GPT_MODEL,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: '다음 꼬리질문을 생성하세요. JSON 형식으로 응답하세요.' }
      ],
      temperature: 0.8,
      response_format: { type: 'json_object' }
    });

    const result = JSON.parse(completion.choices[0].message.content || '{}');

    console.log('[꼬리질문 생성] 완료:', result.question);
    console.log('[꼬리질문 생성] 타입:', result.type);

    return {
      question: result.question,
      type: result.type,
      depth: context.depth + 1,
      topic: result.topic || context.topic,
      attackPoint: result.attackPoint || context.attackPoint || ''
    };
  } catch (error) {
    console.error('[꼬리질문 생성] 오류:', error);
    throw new Error('꼬리질문 생성에 실패했습니다.');
  }
}

export async function generateNewQuestion(
  documents: string,
  previousTopics: string[],
  strategy: InterviewStrategy,
  mandatoryTopics?: QuestionSeed[],
  optionalTopics?: QuestionSeed[],
  coveredTopics?: string[],
  previousQuestions?: string[]
): Promise<{
  question: string;
  type: string;
  depth: number;
  topic: string;
  fromSeed?: boolean;
}> {
  try {
    console.log('[새 질문 생성] 이전 질문 주제:', previousTopics);
    console.log('[새 질문 생성] 이미 다룬 주제:', coveredTopics);

    // 📌 우선순위 1: 필수 주제 중 아직 안 다룬 것
    if (mandatoryTopics && mandatoryTopics.length > 0) {
      const uncoveredMandatory = mandatoryTopics.find(
        seed => !coveredTopics?.includes(seed.source)
      );
      
      if (uncoveredMandatory) {
        console.log('[새 질문 생성] ✅ 필수 주제 선택:', uncoveredMandatory.source);
        
        const attackTypeMap: Record<string, string> = {
          '자발성': '자발성추궁',
          '근거': '근거요구',
          '깊이': '심층',
          '개념': '개념확장',
          '경험확장': '타경험요구'
        };
        
        return {
          question: uncoveredMandatory.suggestedQuestion,
          type: attackTypeMap[uncoveredMandatory.attackVector] || '심층',
          depth: 0,
          topic: uncoveredMandatory.source,
          fromSeed: true
        };
      }
    }

    // 📌 우선순위 2: 선택 주제 중 우선순위 높은 것
    if (optionalTopics && optionalTopics.length > 0) {
      const uncoveredOptional = optionalTopics.filter(
        seed => !coveredTopics?.includes(seed.source)
      ).sort((a, b) => b.priority - a.priority);
      
      if (uncoveredOptional.length > 0) {
        const selectedOptional = uncoveredOptional[0];
        console.log('[새 질문 생성] ✅ 선택 주제 선택:', selectedOptional.source);
        
        const attackTypeMap: Record<string, string> = {
          '자발성': '자발성추궁',
          '근거': '근거요구',
          '깊이': '심층',
          '개념': '개념확장',
          '경험확장': '타경험요구'
        };
        
        return {
          question: selectedOptional.suggestedQuestion,
          type: attackTypeMap[selectedOptional.attackVector] || '심층',
          depth: 0,
          topic: selectedOptional.source,
          fromSeed: true
        };
      }
    }

    // 📌 우선순위 3: AI가 새로운 주제 생성
    console.log('[새 질문 생성] AI가 새로운 주제 생성');

    const previousQuestionsText = previousQuestions && previousQuestions.length > 0
      ? `\n\n⚠️ 이미 질문한 내용 (절대 반복 금지):\n${previousQuestions.map((q, i) => `${i + 1}. ${q}`).join('\n')}`
      : '';

    const prompt = `당신은 하나고등학교 입학사정관입니다.

다음 서류를 바탕으로 새로운 주제의 질문을 생성하세요.

서류:
${documents.substring(0, 1000)}...

이미 다룬 주제: ${previousTopics.join(', ')}${previousQuestionsText}

**중요 규칙:**
- 위에 나열된 질문과 유사하거나 같은 질문을 절대 하지 마세요
- 완전히 새로운 각도에서 질문하세요
- 서류의 다른 부분을 다루세요

새로운 주제를 선택하여 질문하세요. (자소서 또는 생기부에서)

JSON 형식:
{
  "question": "질문",
  "type": "압박|심층|자발성추궁|근거요구",
  "topic": "새 주제"
}`;

    const completion = await openai.chat.completions.create({
      model: GPT_MODEL,
      messages: [
        { role: 'system', content: prompt }
      ],
      temperature: 0.8,
      response_format: { type: 'json_object' }
    });

    const result = JSON.parse(completion.choices[0].message.content || '{}');

    console.log('[새 질문 생성] 완료:', result.topic);

    return {
      question: result.question,
      type: result.type,
      depth: 0,
      topic: result.topic,
      fromSeed: false
    };
  } catch (error) {
    console.error('[새 질문 생성] 오류:', error);
    throw new Error('새 질문 생성에 실패했습니다.');
  }
}

