'use client'

import { useEffect, useState, Suspense, useCallback } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Home, History, TrendingUp, AlertCircle, CheckCircle2, Lightbulb } from 'lucide-react'
import Link from 'next/link'
import { AdvancedFeedback } from '@/lib/types/interview'

function FeedbackContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const sessionId = searchParams.get('sessionId')

  const [feedback, setFeedback] = useState<AdvancedFeedback | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  const loadFeedback = useCallback(async () => {
    if (!sessionId) return

    try {
      const response = await fetch('/api/interview/end', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error)
      }

      setFeedback(data.feedback)
    } catch (error: any) {
      setError(error.message || '피드백을 불러오는데 실패했습니다')
    } finally {
      setIsLoading(false)
    }
  }, [sessionId])

  useEffect(() => {
    if (!sessionId) {
      router.push('/')
      return
    }

    loadFeedback()
  }, [sessionId, router, loadFeedback])

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-500 border-t-transparent mx-auto mb-6"></div>
          <p className="text-xl text-slate-300">피드백을 생성하고 있습니다...</p>
          <p className="text-sm text-slate-500 mt-2">AI가 면접 내용을 분석하고 있습니다</p>
        </div>
      </div>
    )
  }

  if (error || !feedback) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-white mb-2">오류 발생</h1>
          <p className="text-slate-400 mb-6">{error}</p>
          <Button onClick={() => router.push('/')} className="bg-blue-600 hover:bg-blue-700">
            홈으로 돌아가기
          </Button>
        </div>
      </div>
    )
  }

  const 기본평균 = feedback.기본점수 
    ? (feedback.기본점수.답변_논리성 + feedback.기본점수.근거_충분성 + 
       feedback.기본점수.질문_이해도 + feedback.기본점수.자기_성찰) / 4
    : 0

  const 고급평균 = feedback.고급평가
    ? (feedback.고급평가.꼬리질문대응력 + feedback.고급평가.두괄식활용도 + 
       feedback.고급평가.구체성평균 + feedback.고급평가.자발성입증 + 
       feedback.고급평가.근거제시능력) / 5
    : 0

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 py-12 px-4">
      <div className="container mx-auto max-w-5xl">
        {/* 헤더 */}
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold text-white flex items-center gap-3">
            <TrendingUp className="h-8 w-8 text-blue-400" />
            면접 피드백
          </h1>
          <div className="flex gap-3">
            <Link href="/history">
              <Button variant="outline" className="border-slate-600">
                <History className="h-4 w-4 mr-2" />
                이력 보기
              </Button>
            </Link>
            <Link href="/">
              <Button variant="outline" className="border-slate-600">
                <Home className="h-4 w-4 mr-2" />
                홈으로
              </Button>
            </Link>
          </div>
        </div>

        {/* 종합 점수 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <Card className="bg-slate-800/80 border-slate-700">
            <CardHeader>
              <CardTitle className="text-white">기본 평가</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center mb-4">
                <div className="text-5xl font-bold text-blue-400 mb-2">
                  {기본평균.toFixed(1)}
                </div>
                <p className="text-sm text-slate-400">평균 점수</p>
              </div>
              <div className="space-y-3">
                {feedback.기본점수 && Object.entries(feedback.기본점수).map(([key, value]) => (
                  <div key={key} className="flex items-center justify-between">
                    <span className="text-sm text-slate-300">{key.replace('_', ' ')}</span>
                    <Badge variant={value >= 7 ? 'default' : 'destructive'}>
                      {value}/10
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="bg-slate-800/80 border-slate-700">
            <CardHeader>
              <CardTitle className="text-white">고급 평가</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center mb-4">
                <div className="text-5xl font-bold text-cyan-400 mb-2">
                  {고급평균.toFixed(1)}
                </div>
                <p className="text-sm text-slate-400">평균 점수</p>
              </div>
              <div className="space-y-3">
                {feedback.고급평가 && Object.entries(feedback.고급평가).map(([key, value]) => (
                  <div key={key} className="flex items-center justify-between">
                    <span className="text-sm text-slate-300">{key}</span>
                    <Badge variant={value >= 7 ? 'default' : 'destructive'}>
                      {value}/10
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* 질문별 상세 분석 */}
        {feedback.질문별분석 && feedback.질문별분석.length > 0 && (
          <Card className="mb-8 bg-slate-800/80 border-slate-700">
            <CardHeader>
              <CardTitle className="text-white">질문별 상세 분석</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {feedback.질문별분석.map((item, index) => (
                <div key={index} className="p-4 bg-slate-700/50 rounded-lg border border-slate-600">
                  <div className="flex items-center gap-2 mb-3">
                    <Badge className="bg-blue-500/20 text-blue-400">{item.type}</Badge>
                    {item.depth > 0 && (
                      <Badge variant="outline" className="border-yellow-500 text-yellow-400">
                        꼬리질문 {item.depth}단계
                      </Badge>
                    )}
                  </div>
                  
                  <p className="font-semibold text-white mb-2">Q: {item.question}</p>
                  <p className="text-sm text-slate-400 mb-3">A: {item.studentAnswer}</p>
                  
                  <div className="flex gap-2 mb-3">
                    <Badge variant={item.점수.구조 >= 7 ? 'default' : 'secondary'}>
                      구조 {item.점수.구조}/10
                    </Badge>
                    <Badge variant={item.점수.구체성 >= 7 ? 'default' : 'secondary'}>
                      구체성 {item.점수.구체성}/10
                    </Badge>
                    <Badge variant={item.점수.논리성 >= 7 ? 'default' : 'secondary'}>
                      논리성 {item.점수.논리성}/10
                    </Badge>
                  </div>
                  
                  <p className="text-sm text-slate-300 mb-3">{item.평가}</p>
                  
                  <details className="cursor-pointer group">
                    <summary className="text-sm text-blue-400 hover:text-blue-300 list-none flex items-center gap-2">
                      <Lightbulb className="h-4 w-4" />
                      개선 답변 예시 보기
                    </summary>
                    <div className="mt-3 p-4 bg-slate-600/50 rounded text-sm text-slate-200 border-l-4 border-blue-500">
                      {item.개선답변}
                    </div>
                  </details>
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        {/* 패턴 분석 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <Card className="bg-slate-800/80 border-slate-700">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <AlertCircle className="h-5 w-5 text-red-400" />
                약점 패턴
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {feedback.약점패턴 && feedback.약점패턴.length > 0 ? (
                  feedback.약점패턴.map((p, i) => (
                    <li key={i} className="text-sm text-slate-300 flex items-start gap-2">
                      <span className="text-red-400">•</span>
                      <span>{p}</span>
                    </li>
                  ))
                ) : (
                  <li className="text-sm text-slate-400">약점 패턴이 발견되지 않았습니다</li>
                )}
              </ul>
            </CardContent>
          </Card>

          <Card className="bg-slate-800/80 border-slate-700">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5 text-green-400" />
                강점 패턴
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {feedback.강점패턴 && feedback.강점패턴.length > 0 ? (
                  feedback.강점패턴.map((p, i) => (
                    <li key={i} className="text-sm text-slate-300 flex items-start gap-2">
                      <span className="text-green-400">•</span>
                      <span>{p}</span>
                    </li>
                  ))
                ) : (
                  <li className="text-sm text-slate-400">강점이 더 발견되지 않았습니다</li>
                )}
              </ul>
            </CardContent>
          </Card>
        </div>

        {/* 다음 면접 전략 */}
        {feedback.다음면접전략 && (
          <Card className="mb-8 bg-gradient-to-br from-blue-900/50 to-cyan-900/50 border-blue-700">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <Lightbulb className="h-5 w-5 text-yellow-400" />
                다음 면접 전략
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h4 className="font-semibold text-blue-300 mb-2">집중 연습 주제</h4>
                <ul className="space-y-1">
                  {feedback.다음면접전략.집중연습주제?.map((t, i) => (
                    <li key={i} className="text-sm text-slate-200">• {t}</li>
                  ))}
                </ul>
              </div>
              
              {feedback.다음면접전략.회피패턴&& feedback.다음면접전략.회피패턴.length > 0 && (
                <div>
                  <h4 className="font-semibold text-orange-300 mb-2">회피 패턴</h4>
                  <ul className="space-y-1">
                    {feedback.다음면접전략.회피패턴.map((p, i) => (
                      <li key={i} className="text-sm text-slate-200">• {p}</li>
                    ))}
                  </ul>
                </div>
              )}
              
              <div>
                <h4 className="font-semibold text-green-300 mb-2">개선 방법</h4>
                <ul className="space-y-1">
                  {feedback.다음면접전략.개선방법?.map((m, i) => (
                    <li key={i} className="text-sm text-slate-200">• {m}</li>
                  ))}
                </ul>
              </div>
            </CardContent>
          </Card>
        )}

        {/* 액션 버튼 */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link href="/upload">
            <Button size="lg" className="bg-gradient-to-r from-blue-500 to-cyan-500">
              새 면접 시작하기
            </Button>
          </Link>
          <Link href="/history">
            <Button size="lg" variant="outline" className="border-slate-600">
              <History className="h-4 w-4 mr-2" />
              면접 이력 보기
            </Button>
          </Link>
        </div>
      </div>
    </div>
  )
}

export default function FeedbackPage() {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900">
        <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-500 border-t-transparent"></div>
      </div>
    }>
      <FeedbackContent />
    </Suspense>
  )
}
