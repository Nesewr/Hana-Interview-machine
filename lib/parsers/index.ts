import { parsePDF } from './pdf'
import { parseDOCX } from './docx'

export async function parseDocument(buffer: Buffer, filename: string): Promise<string> {
  const extension = filename.toLowerCase().split('.').pop()

  switch (extension) {
    case 'pdf':
      return await parsePDF(buffer)
    case 'doc':
    case 'docx':
      return await parseDOCX(buffer)
    case 'txt':
      return buffer.toString('utf-8')
    default:
      throw new Error(`지원하지 않는 파일 형식입니다: ${extension}`)
  }
}

