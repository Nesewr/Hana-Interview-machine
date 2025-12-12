import { getOpenAI, WHISPER_MODEL } from './openai'
import fs from 'fs'
import path from 'path'
import crypto from 'crypto'

export async function transcribeAudio(audioBuffer: Buffer): Promise<string> {
  const openai = getOpenAI()
  
  try {
    // 임시 파일로 저장 (Whisper API는 파일 경로 또는 스트림 필요)
    const tempDir = path.join(process.cwd(), 'tmp')
    if (!fs.existsSync(tempDir)) {
      fs.mkdirSync(tempDir, { recursive: true })
    }

    // crypto.randomUUID() 사용 (Node.js 내장)
    const tempFilePath = path.join(tempDir, `${crypto.randomUUID()}.webm`)
    fs.writeFileSync(tempFilePath, audioBuffer)

    // Whisper API 호출
    const transcription = await openai.audio.transcriptions.create({
      file: fs.createReadStream(tempFilePath),
      model: WHISPER_MODEL,
      language: 'ko',
    })

    // 임시 파일 삭제
    try {
      fs.unlinkSync(tempFilePath)
    } catch (e) {
      console.warn('Failed to delete temp file:', e)
    }

    return transcription.text
  } catch (error) {
    console.error('Whisper API error:', error)
    throw new Error('음성 변환에 실패했습니다.')
  }
}
