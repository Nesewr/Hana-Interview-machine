import pdfParse from 'pdf-parse'

export async function parsePDF(buffer: Buffer): Promise<string> {
  try {
    const data = await pdfParse(buffer)
    return data.text
  } catch (error) {
    console.error('PDF parsing error:', error)
    throw new Error('PDF 파일을 파싱할 수 없습니다.')
  }
}
