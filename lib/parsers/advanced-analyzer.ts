import { openai, GPT_MODEL } from '../ai/openai';
import { ParsedDocument } from '../types/document';

const DOCUMENT_ANALYSIS_PROMPT = `당신은 하나고 면접 준비 전문가입니다.
생기부/자소서를 분석하여 면접관이 물어볼 만한 포인트를 모두 추출하세요.

## 추출 항목

### 생활기록부 분석
1. **선생님 코멘트**
   - "~이 돋보임", "~한 모습을 보임", "~능력이 뛰어남" 등
   - 질문: "왜 이런 평가를 받았다고 생각해?"

2. **활동 내역**
   - 동아리, 봉사, 프로젝트 등
   - 자발성 의심 포인트 찾기
   - 질문: "자발적으로 한 거야?", "다른 친구들은?"

3. **독서**
   - 책 제목, 저자, 읽은 맥락
   - 질문: "언제 읽었어?", "어떻게 찾았어?", "핵심 개념 설명해봐"
   - 특히 생기부에만 있고 자소서에 없는 책 주목

### 자기소개서 분석
1. **자발성 표현**
   - "스스로", "주도적으로", "자발적으로" 등의 표현 찾기
   - 진짜 자발적인지 확인 필요

2. **주장 및 인과관계**
   - 근거 없는 주장 찾기 (예: "~하면 ~한다")
   - 질문: "통계 자료는?", "객관적 근거는?"

3. **추상적 표현**
   - "다양한", "여러", "많은", "폭넓은" 등
   - 질문: "구체적으로 어떤?", "몇 개?"

4. **독특한 경험/지식**
   - 면접관의 호기심을 자극하는 부분
   - 원서 독해, 특이한 연구, 고급 개념 등
   - 깊이 파고들 포인트

5. **협력 경험**
   - 팀 활동, 협업 언급
   - 질문: "다른 협력 경험도 말해봐"

## 출력 형식

JSON으로 반환하세요:
{
  "type": "생활기록부|자기소개서",
  "teacherComments": [
    {
      "subject": "과목/영역",
      "comment": "코멘트 원문",
      "keywords": ["키워드1", "키워드2"]
    }
  ],
  "activities": [
    {
      "name": "활동명",
      "description": "설명",
      "role": "역할"
    }
  ],
  "books": [
    {
      "title": "책 제목",
      "author": "저자",
      "context": "읽은 맥락"
    }
  ],
  "selfMotivations": [
    {
      "claim": "주장/동기",
      "evidence": "근거",
      "weakness": "약점 (없으면 빈 문자열)"
    }
  ],
  "claims": [
    {
      "statement": "주장",
      "hasEvidence": false,
      "needsStatistics": true
    }
  ],
  "questionSeeds": [
    {
      "source": "원문 일부",
      "type": "teacherComment|claim|activity|book|selfMotivation",
      "attackVector": "자발성|근거|깊이|개념|경험확장",
      "suggestedQuestion": "제안 질문",
      "priority": 8
    }
  ],
  "curiosityTriggers": [
    {
      "text": "흥미로운 부분 원문",
      "reason": "왜 흥미로운지",
      "priority": 9
    }
  ]
}`;

export async function analyzeDocument(
  rawText: string,
  docType: string
): Promise<ParsedDocument> {
  try {
    console.log(`[문서 분석] 시작 - 타입: ${docType}, 길이: ${rawText.length}자`);

    const completion = await openai.chat.completions.create({
      model: GPT_MODEL,
      messages: [
        { role: 'system', content: DOCUMENT_ANALYSIS_PROMPT },
        { 
          role: 'user', 
          content: `문서 유형: ${docType}\n\n내용:\n${rawText}` 
        }
      ],
      temperature: 0.3,
      response_format: { type: 'json_object' }
    });

    const analysis = JSON.parse(completion.choices[0].message.content || '{}');

    console.log('[문서 분석] 완료');
    console.log(`[문서 분석] - 질문 시드: ${analysis.questionSeeds?.length || 0}개`);
    console.log(`[문서 분석] - 호기심 트리거: ${analysis.curiosityTriggers?.length || 0}개`);
    console.log(`[문서 분석] - 선생님 코멘트: ${analysis.teacherComments?.length || 0}개`);
    console.log(`[문서 분석] - 활동: ${analysis.activities?.length || 0}개`);
    console.log(`[문서 분석] - 독서: ${analysis.books?.length || 0}개`);

    return {
      type: docType as '생활기록부' | '자기소개서',
      rawContent: rawText,
      teacherComments: analysis.teacherComments || [],
      activities: analysis.activities || [],
      books: analysis.books || [],
      selfMotivations: analysis.selfMotivations || [],
      claims: analysis.claims || [],
      questionSeeds: analysis.questionSeeds || [],
      curiosityTriggers: analysis.curiosityTriggers || []
    };
  } catch (error) {
    console.error('[문서 분석] 오류:', error);
    
    // 실패 시 기본 구조 반환
    return {
      type: docType as '생활기록부' | '자기소개서',
      rawContent: rawText,
      teacherComments: [],
      activities: [],
      books: [],
      selfMotivations: [],
      claims: [],
      questionSeeds: [],
      curiosityTriggers: []
    };
  }
}

