import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getOrCreateGuestUser } from '@/lib/guest-user'

export async function GET(
  request: NextRequest,
  { params }: { params: { sessionId: string } }
) {
  try {
    const user = await getOrCreateGuestUser()
    const sessionId = params.sessionId

    const session = await prisma.interviewSession.findUnique({
      where: {
        id: sessionId,
        userId: user.id
      }
    })

    if (!session) {
      return NextResponse.json(
        { error: '세션을 찾을 수 없습니다' },
        { status: 404 }
      )
    }

    return NextResponse.json(session)
  } catch (error: any) {
    console.error('[세션 조회] 오류:', error)
    return NextResponse.json(
      { error: '세션 조회 중 오류가 발생했습니다' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { sessionId: string } }
) {
  try {
    const user = await getOrCreateGuestUser()
    const sessionId = params.sessionId

    // 세션 존재 여부 확인
    const session = await prisma.interviewSession.findUnique({
      where: {
        id: sessionId,
        userId: user.id
      }
    })

    if (!session) {
      return NextResponse.json(
        { error: '세션을 찾을 수 없습니다' },
        { status: 404 }
      )
    }

    // 세션 삭제 (Cascade로 관련 데이터 자동 삭제)
    await prisma.interviewSession.delete({
      where: {
        id: sessionId,
        userId: user.id
      }
    })

    console.log('[세션 삭제] 성공:', sessionId)

    return NextResponse.json({ 
      success: true,
      message: '면접 이력이 삭제되었습니다' 
    })
  } catch (error: any) {
    console.error('[세션 삭제] 오류:', error)
    return NextResponse.json(
      { error: '세션 삭제 중 오류가 발생했습니다' },
      { status: 500 }
    )
  }
}

