import OpenAI from 'openai'

// 환경변수는 런타임에 체크 (빌드 시점에는 체크하지 않음)
function getOpenAIClient(): OpenAI {
  const apiKey = process.env.OPENAI_API_KEY
  
  console.log('[OpenAI] API 키 확인:', apiKey ? `설정됨 (${apiKey.substring(0, 10)}...)` : '설정 안됨')
  
  if (!apiKey) {
    throw new Error('OPENAI_API_KEY is not set in environment variables')
  }
  
  if (apiKey === 'sk-test') {
    throw new Error('OPENAI_API_KEY가 테스트 키입니다. 실제 API 키를 설정해주세요.')
  }
  
  return new OpenAI({ apiKey })
}

// 지연 초기화를 위한 getter
let _openai: OpenAI | null = null

export function getOpenAI(): OpenAI {
  if (!_openai) {
    _openai = getOpenAIClient()
  }
  return _openai
}

// 기존 호환성을 위한 export (주의: 런타임에만 사용)
export const openai = {
  get chat() {
    return getOpenAI().chat
  },
  get audio() {
    return getOpenAI().audio
  },
}

export const GPT_MODEL = 'gpt-4o'
export const WHISPER_MODEL = 'whisper-1'
