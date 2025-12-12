import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getOpenAI, GPT_MODEL } from '@/lib/ai/openai'
import { generateInterviewContext, generateInterviewPrompt } from '@/lib/ai/advanced-prompts'
import { getOrCreateGuestUser } from '@/lib/guest-user'
import { InterviewStrategy, QuestionContext } from '@/lib/types/interview'
import { QuestionSeed } from '@/lib/types/document'

export async function POST(request: NextRequest) {
  try {
    console.log('[면접 시작] API 호출됨')

    // 게스트 유저 사용
    const user = await getOrCreateGuestUser()
    console.log('[면접 시작] 게스트 유저:', user.id)

    const { 
      documentIds,
      mode = 'normal',
      style = '랜덤',
      focus = '균형'
    } = await request.json()
    
    console.log('[면접 시작] 문서 IDs:', documentIds)
    console.log('[면접 시작] 모드:', mode, '스타일:', style, '초점:', focus)

    if (!documentIds || !Array.isArray(documentIds) || documentIds.length === 0) {
      return NextResponse.json({ error: '문서 ID가 필요합니다' }, { status: 400 })
    }

    // 문서 가져오기
    const documents = await prisma.document.findMany({
      where: {
        id: { in: documentIds },
        userId: user.id,
      },
      select: {
        id: true,
        type: true,
        parsedText: true,
        analysis: true, // 주제 분석 결과 포함
      },
    })

    console.log('[면접 시작] 찾은 문서 개수:', documents.length)

    if (documents.length === 0) {
      return NextResponse.json({ error: '문서를 찾을 수 없습니다' }, { status: 404 })
    }

    // 📌 Phase 6: 면접 주제 선정 (하이브리드 방식)
    // 모든 문서에서 questionSeeds 추출 및 통합
    const allQuestionSeeds: QuestionSeed[] = []
    
    for (const doc of documents) {
      if (doc.analysis) {
        try {
          const analysis = JSON.parse(doc.analysis)
          if (analysis.questionSeeds && Array.isArray(analysis.questionSeeds)) {
            allQuestionSeeds.push(...analysis.questionSeeds)
          }
        } catch (error) {
          console.warn('[면접 시작] 문서 분석 파싱 실패:', doc.id, error)
        }
      }
    }

    console.log('[면접 시작] 추출된 질문 시드:', allQuestionSeeds.length)

    // 우선순위 정렬
    const sortedSeeds = allQuestionSeeds.sort((a, b) => b.priority - a.priority)
    
    // 필수 주제 3개 선정 (우선순위 높은 것)
    const mandatoryTopics = sortedSeeds.slice(0, 3)
    
    // 선택 주제 (나머지)
    const optionalTopics = sortedSeeds.slice(3)

    console.log('[면접 시작] 필수 주제:', mandatoryTopics.map(t => t.source).join(', '))
    console.log('[면접 시작] 선택 주제:', optionalTopics.length, '개')

    // 전략 설정
    const strategy: InterviewStrategy = {
      mode,
      style,
      focus,
      currentTopicDepth: 0,
      maxDepthPerTopic: 4,
      attackPatterns: {
        자발성추궁: mode !== 'gentle',
        객관적근거요구: mode === 'aggressive',
        극단적상황적용: mode === 'aggressive',
        타경험요구: true,
        개념경계질문: mode !== 'gentle'
      }
    }

    // 면접 세션 생성
    const interviewSession = await prisma.interviewSession.create({
      data: {
        userId: user.id,
        startedAt: new Date(),
        mode,
        style,
        focus,
        strategy: JSON.stringify(strategy),
        transcript: JSON.stringify([]),
        questionDepths: JSON.stringify([]),
        answerQuality: JSON.stringify([]),
        mandatoryTopics: JSON.stringify(mandatoryTopics),
        optionalTopics: JSON.stringify(optionalTopics),
        coveredTopics: JSON.stringify([]),
        currentTopicStartTime: 0,
      },
    })

    console.log('[면접 시작] 세션 생성됨:', interviewSession.id)

    // 첫 질문 생성
    const documentContext = generateInterviewContext(documents)
    let firstQuestion: any
    let firstTopic: string

    // 필수 주제가 있으면 첫 번째 필수 주제로 질문 생성
    if (mandatoryTopics.length > 0) {
      const firstMandatory = mandatoryTopics[0]
      
      console.log('[면접 시작] 첫 필수 주제로 질문 생성:', firstMandatory.source)
      
      const initialContext: QuestionContext = {
        depth: 0,
        type: firstMandatory.attackVector === '자발성' ? '자발성추궁' : 
              firstMandatory.attackVector === '근거' ? '근거요구' :
              firstMandatory.attackVector === '개념' ? '개념확장' : '심층',
        weakPoints: [],
        triggerKeywords: [],
        topic: firstMandatory.source
      }
      
      const systemPrompt = generateInterviewPrompt(initialContext, strategy)
      const openai = getOpenAI()

      const completion = await openai.chat.completions.create({
        model: GPT_MODEL,
        messages: [
          { role: 'system', content: systemPrompt },
          { 
            role: 'user', 
            content: `서류 내용:\n${documentContext}\n\n다음 주제로 질문하세요:\n주제: ${firstMandatory.source}\n제안 질문: ${firstMandatory.suggestedQuestion}\n공격 방향: ${firstMandatory.attackVector}` 
          },
        ],
        temperature: 0.8,
        response_format: { type: 'json_object' },
      })

      firstQuestion = JSON.parse(completion.choices[0].message.content || '{}')
      firstTopic = firstMandatory.source
    } else {
      // 필수 주제가 없으면 기존 방식대로
      console.log('[면접 시작] 일반 방식으로 첫 질문 생성')
      
      const initialContext: QuestionContext = {
        depth: 0,
        type: '심층',
        weakPoints: [],
        triggerKeywords: [],
        topic: '서류 기반 첫 질문'
      }
      
      const systemPrompt = generateInterviewPrompt(initialContext, strategy)
      const openai = getOpenAI()

      const completion = await openai.chat.completions.create({
        model: GPT_MODEL,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: documentContext },
        ],
        temperature: 0.8,
        response_format: { type: 'json_object' },
      })

      firstQuestion = JSON.parse(completion.choices[0].message.content || '{}')
      firstTopic = firstQuestion.topic || '첫 질문'
    }

    console.log('[면접 시작] 첫 질문:', firstQuestion)

    // 대화 이력에 첫 질문 추가
    const transcript = [
      { role: 'system', content: documentContext },
      { 
        role: 'assistant', 
        content: firstQuestion.question, 
        type: firstQuestion.type,
        depth: 0,
        topic: firstTopic
      },
    ]

    // 첫 주제를 다룬 주제로 추가
    const coveredTopics = [firstTopic]

    await prisma.interviewSession.update({
      where: { id: interviewSession.id },
      data: {
        transcript: JSON.stringify(transcript),
        coveredTopics: JSON.stringify(coveredTopics),
      },
    })

    return NextResponse.json({
      sessionId: interviewSession.id,
      question: firstQuestion.question,
      questionType: firstQuestion.type,
      depth: 0,
      topic: firstTopic,
      mandatoryTopics: mandatoryTopics,
      optionalTopics: optionalTopics.length,
    })
  } catch (error: any) {
    console.error('[면접 시작] 오류 발생:', error)
    console.error('[면접 시작] 오류 스택:', error.stack)
    
    return NextResponse.json(
      { 
        error: '면접 시작 중 오류가 발생했습니다',
        details: error.message,
      },
      { status: 500 }
    )
  }
}
