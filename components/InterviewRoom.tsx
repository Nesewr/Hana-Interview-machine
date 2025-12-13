'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { Clock, MessageSquare, Send, AlertTriangle, User, Bot, CheckCircle, Circle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { VoiceRecorder } from './VoiceRecorder'
import { AnswerCoach } from './AnswerCoach'
import { AICoach } from './AICoach'
import { formatTime } from '@/lib/utils'

interface QuestionSeed {
  source: string
  type: 'teacherComment' | 'claim' | 'activity' | 'book' | 'selfMotivation'
  attackVector: '자발성' | '근거' | '깊이' | '개념' | '경험확장'
  suggestedQuestion: string
  priority: number
}

interface Message {
  role: 'user' | 'assistant'
  content: string
  type?: string
  depth?: number
  topic?: string
  timestamp?: string
}

interface InterviewRoomProps {
  documentIds: string[]
  mode?: string
  style?: string
  focus?: string
}

export function InterviewRoom({ documentIds, mode = 'normal', style = '랜덤', focus = '균형' }: InterviewRoomProps) {
  const router = useRouter()
  const [sessionId, setSessionId] = useState<string | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [currentAnswer, setCurrentAnswer] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [coachEnabled, setCoachEnabled] = useState(true)
  const [aiCoachEnabled, setAICoachEnabled] = useState(true)
  const [remainingTime, setRemainingTime] = useState(15 * 60) // 15분
  const [isLoading, setIsLoading] = useState(true)
  const [inputMode, setInputMode] = useState<'text' | 'voice'>('text')
  const [questionCount, setQuestionCount] = useState(0)
  const [errorMessage, setErrorMessage] = useState('')
  const [currentDepth, setCurrentDepth] = useState(0)
  const [currentTopic, setCurrentTopic] = useState('')
  const [mandatoryTopics, setMandatoryTopics] = useState<QuestionSeed[]>([]) // 📌 필수 주제
  const [coveredTopics, setCoveredTopics] = useState<string[]>([]) // 📌 다룬 주제
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const sessionIdRef = useRef<string | null>(null)

  // sessionId를 ref로도 관리
  useEffect(() => {
    sessionIdRef.current = sessionId
  }, [sessionId])

  const endInterview = useCallback(async () => {
    const currentSessionId = sessionIdRef.current
    if (!currentSessionId) return

    try {
      const response = await fetch('/api/interview/end', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId: currentSessionId }),
      })

      const data = await response.json()

      if (response.ok) {
        router.push(`/feedback?sessionId=${currentSessionId}`)
      }
    } catch (error) {
      console.error('End interview error:', error)
    }
  }, [router])

  const startInterview = useCallback(async () => {
    try {
      console.log('면접 시작 요청:', documentIds, { mode, style, focus })
      
      const response = await fetch('/api/interview/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ documentIds, mode, style, focus }),
      })

      const data = await response.json()

      if (!response.ok) {
        console.error('면접 시작 실패:', data)
        throw new Error(data.error || data.details || '면접 시작에 실패했습니다')
      }

      setSessionId(data.sessionId)
      sessionIdRef.current = data.sessionId
      setMessages([
        {
          role: 'assistant',
          content: data.question,
          type: data.questionType,
          depth: data.depth || 0,
          topic: data.topic || '첫 질문'
        },
      ])
      setQuestionCount(1)
      setCurrentDepth(data.depth || 0)
      setCurrentTopic(data.topic || '첫 질문')
      
      // 📌 주제 데이터 설정
      if (data.mandatoryTopics) {
        setMandatoryTopics(data.mandatoryTopics)
      }
      if (data.topic) {
        setCoveredTopics([data.topic])
      }
    } catch (error: any) {
      console.error('면접 시작 오류:', error)
      setErrorMessage(error.message || '면접 시작에 실패했습니다')
      setIsLoading(false)
    } finally {
      setIsLoading(false)
    }
  }, [documentIds, mode, style, focus, router])

  // 면접 시작
  useEffect(() => {
    startInterview()
  }, [startInterview])

  // 타이머
  useEffect(() => {
    if (!sessionId || remainingTime <= 0) return

    const timer = setInterval(() => {
      setRemainingTime((prev) => {
        const newTime = prev - 1
        if (newTime <= 0) {
          endInterview()
          return 0
        }
        return newTime
      })
    }, 1000)

    return () => clearInterval(timer)
  }, [sessionId, remainingTime, endInterview])

  // 자동 스크롤
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const submitAnswer = async (answer: string) => {
    if (!answer.trim() || !sessionId || isSubmitting) return

    setIsSubmitting(true)

    // 사용자 답변 추가
    const userMessage: Message = {
      role: 'user',
      content: answer,
      timestamp: new Date().toISOString(),
    }
    setMessages((prev) => [...prev, userMessage])
    setCurrentAnswer('')

    try {
      const response = await fetch('/api/interview/answer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId,
          answer,
          isVoice: inputMode === 'voice',
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error)
      }

      if (data.finished) {
        endInterview()
        return
      }

      // AI 질문 추가
      const newMessage = {
        role: 'assistant' as const,
        content: data.nextQuestion,
        type: data.questionType,
        depth: data.depth || 0,
        topic: data.topic || '질문'
      }
      
      setMessages((prev) => [...prev, newMessage])
      setRemainingTime(data.remainingTime)
      setQuestionCount((prev) => prev + 1)
      setCurrentDepth(data.depth || 0)
      setCurrentTopic(data.topic || '질문')
      
      // 📌 주제 데이터 업데이트
      if (data.coveredTopics) {
        setCoveredTopics(data.coveredTopics)
      }
    } catch (error: any) {
      alert(error.message || '답변 전송에 실패했습니다')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleVoiceTranscription = (text: string) => {
    setCurrentAnswer(text)
    setInputMode('text')
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-500 border-t-transparent mx-auto mb-6"></div>
          <p className="text-xl text-slate-300">면접을 준비하고 있습니다...</p>
          <p className="text-sm text-slate-500 mt-2">서류를 분석하고 첫 질문을 생성하고 있습니다</p>
          {errorMessage && (
            <div className="mt-6 max-w-md mx-auto">
              <div className="bg-red-500/20 border border-red-500/50 rounded-lg p-4">
                <p className="text-red-300 text-sm mb-3">{errorMessage}</p>
                <Button 
                  onClick={() => router.push('/upload')}
                  variant="outline"
                  className="border-red-500 text-red-300 hover:bg-red-500/10"
                >
                  돌아가기
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    )
  }

  const progress = ((15 * 60 - remainingTime) / (15 * 60)) * 100
  const isLowTime = remainingTime < 180 // 3분 미만

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 py-6 px-4">
      <div className="container mx-auto max-w-4xl">
        {/* 헤더 */}
        <Card className="mb-6 bg-slate-800/80 border-slate-700">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <Clock className={`h-5 w-5 ${isLowTime ? 'text-red-400' : 'text-blue-400'}`} />
                  <span className={`text-3xl font-bold font-mono ${isLowTime ? 'text-red-400' : 'text-white'}`}>
                    {formatTime(remainingTime)}
                  </span>
                  {isLowTime && (
                    <AlertTriangle className="h-5 w-5 text-red-400 animate-pulse" />
                  )}
                </div>
                <div className="flex items-center gap-4 text-sm text-slate-400">
                  <span>질문 {questionCount}</span>
                  {messages.length > 0 && messages[messages.length - 1]?.depth !== undefined && (
                    <span className="flex items-center gap-1">
                      {(messages[messages.length - 1]?.depth || 0) > 0 && (
                        <>
                          <span className="text-yellow-400">꼬리질문</span>
                          <Badge variant="outline" className="text-xs border-yellow-500 text-yellow-400">
                            {messages[messages.length - 1]?.depth}단계
                          </Badge>
                        </>
                      )}
                    </span>
                  )}
                </div>
              </div>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={endInterview}
                className="border-slate-600 text-slate-300 hover:bg-slate-700 hover:text-white"
              >
                면접 종료
              </Button>
            </div>
            <Progress 
              value={progress} 
              className="mt-4 h-2 bg-slate-700" 
            />
          </CardContent>
        </Card>

        {/* 📌 면접 주제 진행률 */}
        {mandatoryTopics.length > 0 && (
          <Card className="mb-6 bg-slate-800/80 border-slate-700">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg text-white flex items-center gap-2">
                <MessageSquare className="h-5 w-5 text-blue-400" />
                오늘의 면접 주제
                <Badge variant="outline" className="ml-2 border-blue-500 text-blue-400">
                  {coveredTopics.length}/{mandatoryTopics.length}
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="space-y-2">
                {mandatoryTopics.map((topic, index) => {
                  const isCovered = coveredTopics.includes(topic.source)
                  const isCurrent = currentTopic === topic.source
                  
                  return (
                    <div 
                      key={index}
                      className={`flex items-start gap-3 p-3 rounded-lg transition-all ${
                        isCurrent 
                          ? 'bg-blue-500/20 border border-blue-500/50' 
                          : isCovered 
                            ? 'bg-green-500/10 border border-green-500/30' 
                            : 'bg-slate-700/30 border border-slate-600/30'
                      }`}
                    >
                      <div className="flex-shrink-0 mt-0.5">
                        {isCovered ? (
                          <CheckCircle className="h-5 w-5 text-green-400" />
                        ) : isCurrent ? (
                          <Clock className="h-5 w-5 text-blue-400 animate-pulse" />
                        ) : (
                          <Circle className="h-5 w-5 text-slate-500" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className={`text-sm font-medium ${
                            isCovered 
                              ? 'text-green-300' 
                              : isCurrent 
                                ? 'text-blue-300' 
                                : 'text-slate-400'
                          }`}>
                            {topic.source}
                          </span>
                          <Badge 
                            variant="outline" 
                            className={`text-xs ${
                              topic.attackVector === '자발성' 
                                ? 'border-red-500 text-red-400' 
                                : topic.attackVector === '근거' 
                                  ? 'border-orange-500 text-orange-400' 
                                  : 'border-slate-500 text-slate-400'
                            }`}
                          >
                            {topic.attackVector}
                          </Badge>
                        </div>
                        <p className="text-xs text-slate-500 line-clamp-1">
                          {topic.suggestedQuestion}
                        </p>
                      </div>
                    </div>
                  )
                })}
              </div>
              
              {coveredTopics.length < mandatoryTopics.length && (
                <div className="mt-4 pt-4 border-t border-slate-700">
                  <p className="text-xs text-slate-400 text-center">
                    아직 {mandatoryTopics.length - coveredTopics.length}개의 필수 주제가 남았습니다
                  </p>
                </div>
              )}
              
              {coveredTopics.length === mandatoryTopics.length && (
                <div className="mt-4 pt-4 border-t border-slate-700">
                  <p className="text-xs text-green-400 text-center flex items-center justify-center gap-2">
                    <CheckCircle className="h-4 w-4" />
                    모든 필수 주제를 다뤘습니다!
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* 대화 이력 */}
        <Card className="mb-6 bg-slate-800/80 border-slate-700">
          <CardContent className="p-6 max-h-[50vh] overflow-y-auto">
            <div className="space-y-6">
              {messages.map((message, index) => (
                <div
                  key={index}
                  className={`flex gap-4 ${message.role === 'user' ? 'flex-row-reverse' : ''}`}
                >
                  {/* Avatar */}
                  <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center ${
                    message.role === 'assistant' 
                      ? 'bg-blue-500/20 text-blue-400' 
                      : 'bg-green-500/20 text-green-400'
                  }`}>
                    {message.role === 'assistant' ? <Bot className="h-5 w-5" /> : <User className="h-5 w-5" />}
                  </div>

                  {/* Message */}
                  <div className={`flex-1 ${message.role === 'user' ? 'text-right' : ''}`}>
                    {message.role === 'assistant' && message.type && (
                      <div className="mb-2 flex gap-2">
                        <Badge 
                          variant="outline" 
                          className={`${
                            message.type === '압박' || message.type === '자발성추궁'
                              ? 'border-red-500 text-red-400' 
                              : message.type === '심층' 
                              ? 'border-blue-500 text-blue-400'
                              : message.type === '근거요구'
                              ? 'border-purple-500 text-purple-400'
                              : message.type === '개념확장'
                              ? 'border-pink-500 text-pink-400'
                              : 'border-yellow-500 text-yellow-400'
                          }`}
                        >
                          {message.type}
                        </Badge>
                        {message.depth !== undefined && message.depth > 0 && (
                          <Badge variant="outline" className="border-yellow-500 text-yellow-400">
                            {message.depth}단계 꼬리질문
                          </Badge>
                        )}
                      </div>
                    )}
                    <div
                      className={`inline-block rounded-2xl p-4 max-w-[85%] ${
                        message.role === 'user'
                          ? 'bg-blue-600 text-white'
                          : 'bg-slate-700 text-slate-100'
                      }`}
                    >
                      <p className="whitespace-pre-wrap leading-relaxed">{message.content}</p>
                    </div>
                  </div>
                </div>
              ))}
              
              {/* 로딩 인디케이터 */}
              {isSubmitting && (
                <div className="flex gap-4">
                  <div className="flex-shrink-0 w-10 h-10 rounded-full bg-blue-500/20 flex items-center justify-center">
                    <Bot className="h-5 w-5 text-blue-400" />
                  </div>
                  <div className="bg-slate-700 rounded-2xl p-4">
                    <div className="flex gap-1">
                      <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                      <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                      <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                    </div>
                  </div>
                </div>
              )}
              
              <div ref={messagesEndRef} />
            </div>
          </CardContent>
        </Card>

        {/* 답변 입력 */}
        <Card className="bg-slate-800/80 border-slate-700">
          <CardHeader className="pb-2 flex flex-row items-center justify-between">
            <CardTitle className="text-lg text-white">답변하기</CardTitle>
            <div className="flex gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setAICoachEnabled(!aiCoachEnabled)}
                className="text-xs"
              >
                {aiCoachEnabled ? '힌트 끄기' : '힌트 켜기'}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setCoachEnabled(!coachEnabled)}
                className="text-xs"
              >
                {coachEnabled ? '코칭 끄기' : '코칭 켜기'}
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {/* AI 코치 힌트 */}
            {messages.length > 0 && messages[messages.length - 1].role === 'assistant' && (
              <AICoach 
                question={messages[messages.length - 1].content}
                questionType={messages[messages.length - 1].type || ''}
                enabled={aiCoachEnabled}
              />
            )}
            
            <form
              onSubmit={(e) => {
                e.preventDefault()
                submitAnswer(currentAnswer)
              }}
              className="space-y-4"
            >
              <div className="relative">
                <Textarea
                  value={currentAnswer}
                  onChange={(e) => setCurrentAnswer(e.target.value)}
                  placeholder="답변을 입력하세요... (최대 600자, 약 2분 분량)"
                  rows={4}
                  maxLength={600}
                  disabled={isSubmitting || remainingTime === 0}
                  className="resize-none bg-slate-700/50 border-slate-600 text-white placeholder:text-slate-500 focus:border-blue-500"
                />
                <div className="absolute bottom-2 right-2 text-xs text-slate-400">
                  {currentAnswer.length}/600자
                </div>
              </div>
              
              {/* 실시간 코칭 */}
              <AnswerCoach answer={currentAnswer} enabled={coachEnabled} />
              
              <div className="flex items-center justify-between">
                <VoiceRecorder
                  onTranscription={handleVoiceTranscription}
                  disabled={isSubmitting || remainingTime === 0}
                />
                <Button
                  type="submit"
                  disabled={!currentAnswer.trim() || isSubmitting || remainingTime === 0}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  {isSubmitting ? (
                    '전송 중...'
                  ) : (
                    <>
                      <Send className="h-4 w-4 mr-2" />
                      답변 전송
                    </>
                  )}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
