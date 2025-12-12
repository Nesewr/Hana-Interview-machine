import mammoth from 'mammoth'

export async function parseDOCX(buffer: Buffer): Promise<string> {
  try {
    const result = await mammoth.extractRawText({ buffer })
    return result.value
  } catch (error) {
    console.error('DOCX parsing error:', error)
    throw new Error('DOCX 파일을 파싱할 수 없습니다.')
  }
}

