import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getOrCreateGuestUser } from '@/lib/guest-user'
import { generateAdvancedFeedback } from '@/lib/ai/advanced-feedback'

export async function POST(request: NextRequest) {
  try {
    console.log('[면접 종료] API 호출됨')
    
    // 게스트 유저 사용
    const user = await getOrCreateGuestUser()

    const { sessionId } = await request.json()

    if (!sessionId) {
      return NextResponse.json({ error: '세션 ID가 필요합니다' }, { status: 400 })
    }

    // 세션 확인
    const interviewSession = await prisma.interviewSession.findUnique({
      where: { id: sessionId, userId: user.id },
    })

    if (!interviewSession) {
      return NextResponse.json({ error: '세션을 찾을 수 없습니다' }, { status: 404 })
    }

    // 이미 피드백이 생성된 경우
    if (interviewSession.advancedFeedback) {
      console.log('[면접 종료] 기존 피드백 반환')
      const existing = JSON.parse(interviewSession.advancedFeedback)
      return NextResponse.json({ feedback: existing })
    }

    // 데이터 로드
    const transcript = JSON.parse(interviewSession.transcript || '[]') as any[]
    const answerQuality = JSON.parse(interviewSession.answerQuality || '[]') as any[]

    console.log('[면접 종료] 고급 피드백 생성 중...')
    
    // 🔥 고급 피드백 생성
    const advancedFeedback = await generateAdvancedFeedback(transcript, answerQuality)

    // 세션 종료 및 피드백 저장
    const endTime = new Date()
    const duration = Math.floor(
      (endTime.getTime() - new Date(interviewSession.startedAt).getTime()) / 1000
    )

    await prisma.interviewSession.update({
      where: { id: sessionId },
      data: {
        endedAt: endTime,
        duration,
        advancedFeedback: JSON.stringify(advancedFeedback),
        scores: JSON.stringify(advancedFeedback.기본점수),
      },
    })

    console.log('[면접 종료] 완료 - 피드백 저장됨')

    return NextResponse.json({ feedback: advancedFeedback })
  } catch (error: any) {
    console.error('[면접 종료] 오류:', error)
    return NextResponse.json(
      { error: '피드백 생성 중 오류가 발생했습니다', details: error.message },
      { status: 500 }
    )
  }
}
