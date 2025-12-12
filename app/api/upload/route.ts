import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { parseDocument } from '@/lib/parsers'
import { put } from '@vercel/blob'
import { getOrCreateGuestUser } from '@/lib/guest-user'
import { analyzeDocument } from '@/lib/parsers/advanced-analyzer'

export async function POST(request: NextRequest) {
  try {
    console.log('[업로드] API 호출됨')

    // 인증 대신 게스트 유저 사용
    const user = await getOrCreateGuestUser()
    console.log('[업로드] 게스트 유저:', user.id)

    const formData = await request.formData()
    const file = formData.get('file') as File
    const documentType = formData.get('documentType') as string

    console.log('[업로드] 파일:', file?.name, '타입:', documentType)

    if (!file) {
      return NextResponse.json({ error: '파일이 없습니다' }, { status: 400 })
    }

    if (!documentType || !['생활기록부', '자기소개서'].includes(documentType)) {
      return NextResponse.json({ error: '올바른 문서 타입을 선택하세요' }, { status: 400 })
    }

    // 파일 크기 제한 (10MB)
    const MAX_FILE_SIZE = 10 * 1024 * 1024
    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json({ error: '파일 크기는 10MB 이하여야 합니다' }, { status: 400 })
    }

    // 파일을 버퍼로 변환
    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)

    // 문서 파싱
    let parsedText: string
    try {
      console.log('[업로드] 문서 파싱 중...')
      parsedText = await parseDocument(buffer, file.name)
      console.log('[업로드] 파싱 완료. 길이:', parsedText.length)
    } catch (error: any) {
      console.error('[업로드] 파싱 오류:', error)
      return NextResponse.json(
        { error: '문서 파싱에 실패했습니다. 파일 형식을 확인해주세요.' },
        { status: 400 }
      )
    }

    // 파일 저장 (Vercel Blob 또는 로컬)
    let fileUrl: string
    try {
      // Vercel Blob을 사용하는 경우
      if (process.env.BLOB_READ_WRITE_TOKEN) {
        const blob = await put(file.name, buffer, {
          access: 'public',
        })
        fileUrl = blob.url
      } else {
        // 로컬 개발 환경에서는 간단히 파일명만 저장
        fileUrl = `/uploads/${file.name}`
      }
    } catch (error) {
      console.error('[업로드] 파일 저장 오류:', error)
      fileUrl = `/uploads/${file.name}` // 폴백
    }

    // 🔥 고급 문서 분석
    console.log('[업로드] 고급 분석 시작...')
    const analysis = await analyzeDocument(parsedText, documentType)
    
    // 데이터베이스에 저장
    console.log('[업로드] DB 저장 중...')
    const document = await prisma.document.create({
      data: {
        userId: user.id,
        type: documentType,
        fileName: file.name,
        fileUrl,
        parsedText,
        analysis: JSON.stringify(analysis), // 분석 결과 저장
      },
    })

    console.log('[업로드] 성공! 문서 ID:', document.id)
    console.log(`[업로드] 분석 완료 - 질문 시드: ${analysis.questionSeeds.length}개`)

    return NextResponse.json({
      success: true,
      document: {
        id: document.id,
        type: document.type,
        fileName: document.fileName,
        parsedText: parsedText.substring(0, 200) + '...', // 미리보기
        uploadedAt: document.uploadedAt,
        // 분석 요약
        analysisInfo: {
          questionSeeds: analysis.questionSeeds.length,
          curiosityTriggers: analysis.curiosityTriggers.length,
          teacherComments: analysis.teacherComments?.length || 0,
          books: analysis.books?.length || 0
        }
      },
    })
  } catch (error: any) {
    console.error('[업로드] 오류 발생:', error)
    console.error('[업로드] 오류 스택:', error.stack)
    
    return NextResponse.json(
      { 
        error: '파일 업로드 중 오류가 발생했습니다',
        details: error.message,
      },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    // 게스트 유저 사용
    const user = await getOrCreateGuestUser()

    const documents = await prisma.document.findMany({
      where: { userId: user.id },
      orderBy: { uploadedAt: 'desc' },
      select: {
        id: true,
        type: true,
        fileName: true,
        uploadedAt: true,
      },
    })

    return NextResponse.json({ documents })
  } catch (error: any) {
    console.error('[문서 목록] 오류:', error)
    return NextResponse.json(
      { error: '문서 목록을 가져오는 중 오류가 발생했습니다' },
      { status: 500 }
    )
  }
}
