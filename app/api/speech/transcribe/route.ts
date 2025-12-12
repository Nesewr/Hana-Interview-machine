import { NextRequest, NextResponse } from 'next/server'
import { transcribeAudio } from '@/lib/ai/whisper'

export async function POST(request: NextRequest) {
  try {
    // 인증 불필요 (개인 사용)

    const formData = await request.formData()
    const audioFile = formData.get('audio') as File

    if (!audioFile) {
      return NextResponse.json({ error: '오디오 파일이 없습니다' }, { status: 400 })
    }

    // 파일을 버퍼로 변환
    const bytes = await audioFile.arrayBuffer()
    const buffer = Buffer.from(bytes)

    // Whisper API로 음성 변환
    const transcription = await transcribeAudio(buffer)

    return NextResponse.json({ transcription })
  } catch (error) {
    console.error('Transcribe error:', error)
    return NextResponse.json(
      { error: '음성 변환 중 오류가 발생했습니다' },
      { status: 500 }
    )
  }
}
