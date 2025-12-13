import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getOrCreateGuestUser } from '@/lib/guest-user'
import { analyzeAnswer } from '@/lib/ai/answer-analyzer'
import { generateFollowUpQuestion, generateNewQuestion } from '@/lib/ai/followup-engine'
import { InterviewStrategy, QuestionContext } from '@/lib/types/interview'

export async function POST(request: NextRequest) {
  try {
    console.log('[답변 처리] API 호출됨')
    
    // 게스트 유저 사용
    const user = await getOrCreateGuestUser()

    const { sessionId, answer, isVoice } = await request.json()

    if (!sessionId || !answer) {
      return NextResponse.json(
        { error: '세션 ID와 답변이 필요합니다' },
        { status: 400 }
      )
    }

    // 답변 길이 검증 (최대 600자, 약 2분 분량)
    if (answer.length > 600) {
      return NextResponse.json(
        { error: '답변은 최대 600자까지 입력 가능합니다 (약 2분 분량)' },
        { status: 400 }
      )
    }

    // 세션 확인
    const interviewSession = await prisma.interviewSession.findUnique({
      where: { id: sessionId, userId: user.id },
    })

    if (!interviewSession) {
      return NextResponse.json({ error: '세션을 찾을 수 없습니다' }, { status: 404 })
    }

    if (interviewSession.endedAt) {
      return NextResponse.json({ error: '이미 종료된 면접입니다' }, { status: 400 })
    }

    // 현재 대화 이력 및 전략 가져오기
    const transcript = JSON.parse(interviewSession.transcript || '[]') as any[]
    const strategy: InterviewStrategy = JSON.parse(interviewSession.strategy || '{}')
    const answerQuality = JSON.parse(interviewSession.answerQuality || '[]') as any[]
    
    // 📌 주제 관리 데이터 가져오기
    const mandatoryTopics = JSON.parse(interviewSession.mandatoryTopics || '[]')
    const optionalTopics = JSON.parse(interviewSession.optionalTopics || '[]')
    let coveredTopics = JSON.parse(interviewSession.coveredTopics || '[]')

    // 마지막 질문
    const lastQuestion = transcript[transcript.length - 1]
    const currentDepth = lastQuestion?.depth || 0
    const currentTopic = lastQuestion?.topic || '일반'
    
    console.log(`[답변 처리] 현재 깊이: ${currentDepth}, 주제: ${currentTopic}`)
    console.log(`[답변 처리] 필수 주제: ${mandatoryTopics.length}개, 선택 주제: ${optionalTopics.length}개`)
    console.log(`[답변 처리] 다룬 주제:`, coveredTopics)

    // 학생의 답변 추가
    transcript.push({
      role: 'user',
      content: answer,
      isVoice,
      timestamp: new Date().toISOString(),
    })

    // 면접 시간 체크 (15분)
    const startTime = new Date(interviewSession.startedAt).getTime()
    const currentTime = new Date().getTime()
    const elapsedSeconds = Math.floor((currentTime - startTime) / 1000)
    const remainingTime = Math.max(0, 15 * 60 - elapsedSeconds)

    // 15분이 지나면 면접 종료
    if (remainingTime === 0) {
      await prisma.interviewSession.update({
        where: { id: sessionId },
        data: {
          transcript: JSON.stringify(transcript),
          endedAt: new Date(),
          duration: elapsedSeconds,
        },
      })

      console.log('[답변 처리] 시간 종료')
      return NextResponse.json({
        finished: true,
        message: '면접 시간이 종료되었습니다',
      })
    }

    // 🔥 답변 분석 (핵심!)
    const analysis = await analyzeAnswer(
      lastQuestion.content,
      answer,
      JSON.stringify(transcript.slice(0, -1))
    )
    
    console.log('[답변 처리] 분석 완료 - 꼬리질문 필요:', analysis.shouldFollowUp)
    console.log('[답변 처리] 제안된 공격:', analysis.suggestedAttack)

    // 답변 품질 저장
    answerQuality.push({
      question: lastQuestion.content,
      answer,
      analysis,
      timestamp: new Date().toISOString()
    })

    let nextQuestion: any
    let nextDepth = 0

    // 🔥 꼬리질문 vs 새 질문 결정
    if (
      analysis.shouldFollowUp && 
      currentDepth < strategy.maxDepthPerTopic &&
      remainingTime > 120 // 2분 이상 남았을 때만
    ) {
      // 꼬리질문 생성
      console.log(`[답변 처리] 꼬리질문 생성 (${currentDepth} → ${currentDepth + 1})`)
      
      const context: QuestionContext = {
        depth: currentDepth,
        type: lastQuestion.type,
        parentQuestion: lastQuestion.content,
        studentAnswer: answer,
        weakPoints: [
          ...analysis.weakPoints.추상적표현,
          ...analysis.weakPoints.근거부족,
          ...analysis.weakPoints.모순점
        ],
        triggerKeywords: analysis.triggerWords,
        topic: currentTopic,
        attackPoint: analysis.suggestedAttack || undefined
      }
      
      const followUp = await generateFollowUpQuestion(context, strategy)
      nextQuestion = followUp
      nextDepth = followUp.depth
      
      console.log(`[답변 처리] ✅ 꼬리질문 생성됨 (깊이 ${nextDepth})`)
    } else {
      // 새로운 주제로 전환
      console.log('[답변 처리] 새 주제로 전환')
      
      // 이미 다룬 주제들
      const previousTopics = transcript
        .filter((msg: any) => msg.role === 'assistant' && msg.topic)
        .map((msg: any) => msg.topic)
      
      // 📌 이전 질문들 추출 (중복 방지용)
      const previousQuestions = transcript
        .filter((msg: any) => msg.role === 'assistant' && msg.content && msg.depth === 0)
        .map((msg: any) => msg.content)
      
      console.log('[답변 처리] 이전 질문 개수:', previousQuestions.length)
      
      // 문서 내용 가져오기
      const systemMessage = transcript.find((msg: any) => msg.role === 'system')
      const documentContext = systemMessage?.content || ''
      
      // 📌 주제 관리 시스템 활용
      const newQ = await generateNewQuestion(
        documentContext,
        previousTopics,
        strategy,
        mandatoryTopics,
        optionalTopics,
        coveredTopics,
        previousQuestions
      )
      
      nextQuestion = newQ
      nextDepth = 0
      strategy.currentTopicDepth = 0
      
      // 📌 새 주제를 다룬 주제에 추가
      if (newQ.fromSeed && !coveredTopics.includes(newQ.topic)) {
        coveredTopics.push(newQ.topic)
        console.log('[답변 처리] ✅ 새 주제 커버:', newQ.topic, `(${coveredTopics.length}/${mandatoryTopics.length + optionalTopics.length})`)
      }
      
      console.log('[답변 처리] ✅ 새 질문 생성됨:', newQ.topic)
    }

    // 다음 질문을 대화 이력에 추가
    transcript.push({
      role: 'assistant',
      content: nextQuestion.question,
      type: nextQuestion.type,
      topic: nextQuestion.topic,
      depth: nextDepth,
      timestamp: new Date().toISOString(),
    })

    // 세션 업데이트
    await prisma.interviewSession.update({
      where: { id: sessionId },
      data: {
        transcript: JSON.stringify(transcript),
        answerQuality: JSON.stringify(answerQuality),
        strategy: JSON.stringify(strategy),
        coveredTopics: JSON.stringify(coveredTopics), // 📌 업데이트
        duration: elapsedSeconds,
      },
    })

    console.log('[답변 처리] 완료 - 다음 질문 전송')

    return NextResponse.json({
      nextQuestion: nextQuestion.question,
      questionType: nextQuestion.type,
      topic: nextQuestion.topic,
      depth: nextDepth,
      remainingTime,
      finished: false,
      mandatoryTopics: mandatoryTopics, // 📌 UI에 전달
      coveredTopics: coveredTopics, // 📌 UI에 전달
    })
  } catch (error: any) {
    console.error('[답변 처리] 오류:', error)
    console.error('[답변 처리] 스택:', error.stack)
    
    return NextResponse.json(
      { error: '답변 처리 중 오류가 발생했습니다', details: error.message },
      { status: 500 }
    )
  }
}
