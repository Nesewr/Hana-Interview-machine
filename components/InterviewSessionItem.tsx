'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { formatTime, formatDate } from '@/lib/utils'
import { Clock, MessageSquare, TrendingUp, Play, Trash2, X, AlertTriangle } from 'lucide-react'
import Link from 'next/link'

interface InterviewSessionItemProps {
  session: {
    id: string
    startedAt: Date
    endedAt: Date | null
    duration: number
    transcript: string
    scores: string | null
    feedback: string | null
    mode: string
    style: string
  }
}

export function InterviewSessionItem({ session }: InterviewSessionItemProps) {
  const router = useRouter()
  const [isDeleting, setIsDeleting] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)

  const handleDelete = async () => {
    setIsDeleting(true)
    try {
      const response = await fetch(`/api/interview/session/${session.id}`, {
        method: 'DELETE',
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || '삭제 실패')
      }

      // 성공 시 페이지 새로고침
      router.refresh()
    } catch (error: any) {
      alert('삭제 중 오류가 발생했습니다: ' + error.message)
      setIsDeleting(false)
      setShowConfirm(false)
    }
  }

  // 데이터 파싱
  let transcript: any[] = []
  let scores: any = null
  
  try {
    transcript = JSON.parse(session.transcript || '[]')
  } catch {
    transcript = []
  }
  
  try {
    scores = session.scores ? JSON.parse(session.scores) : null
  } catch {
    scores = null
  }
  
  const questionCount = transcript.filter((m: any) => m.role === 'assistant').length
  
  let averageScore = 0
  if (scores) {
    const scoreValues = Object.values(scores) as number[]
    if (scoreValues.length > 0) {
      averageScore = scoreValues.reduce((a, b) => a + b, 0) / scoreValues.length
    }
  }

  return (
    <Card className={`bg-slate-800/50 border-slate-700 relative ${
      isDeleting ? 'opacity-50 pointer-events-none' : ''
    }`}>
      {/* 삭제 확인 오버레이 */}
      {showConfirm && (
        <div className="absolute inset-0 bg-slate-900/95 z-10 rounded-lg flex items-center justify-center p-6">
          <div className="text-center">
            <AlertTriangle className="h-12 w-12 text-yellow-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-white mb-2">정말 삭제하시겠습니까?</h3>
            <p className="text-sm text-slate-400 mb-2">
              면접 세션 - {formatDate(session.startedAt)}
            </p>
            <p className="text-xs text-slate-500 mb-6">
              이 작업은 되돌릴 수 없습니다
            </p>
            <div className="flex gap-3 justify-center">
              <Button
                size="sm"
                variant="outline"
                onClick={() => setShowConfirm(false)}
                className="border-slate-600"
              >
                <X className="h-4 w-4 mr-1" />
                취소
              </Button>
              <Button
                size="sm"
                variant="destructive"
                onClick={handleDelete}
                disabled={isDeleting}
                className="bg-red-600 hover:bg-red-700"
              >
                <Trash2 className="h-4 w-4 mr-1" />
                {isDeleting ? '삭제 중...' : '삭제'}
              </Button>
            </div>
          </div>
        </div>
      )}

      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <CardTitle className="text-white">
                면접 세션 - {formatDate(session.startedAt)}
              </CardTitle>
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="border-blue-500/50 text-blue-400 text-xs">
                  {session.mode === 'aggressive' ? '압박' : session.mode === 'gentle' ? '편안' : '보통'}
                </Badge>
                <Badge variant="outline" className="border-slate-600 text-slate-400 text-xs">
                  {session.style}
                </Badge>
              </div>
            </div>
            <div className="flex items-center gap-4 text-slate-400">
              <div className="flex items-center gap-1">
                <Clock className="h-4 w-4" />
                <span className="text-sm">{formatTime(session.duration)}</span>
              </div>
              <div className="flex items-center gap-1">
                <MessageSquare className="h-4 w-4" />
                <span className="text-sm">질문 {questionCount}개</span>
              </div>
            </div>
          </div>
          
          <div className="flex flex-col items-end gap-2">
            {session.endedAt ? (
              <>
                <Badge 
                  variant="outline" 
                  className={averageScore >= 7 
                    ? 'border-green-500 text-green-400' 
                    : averageScore >= 5 
                    ? 'border-yellow-500 text-yellow-400'
                    : 'border-red-500 text-red-400'
                  }
                >
                  평균 {averageScore.toFixed(1)}/10
                </Badge>
                <div className="flex gap-2">
                  <Link href={`/feedback?sessionId=${session.id}`}>
                    <Button size="sm" variant="outline" className="border-slate-600 text-slate-300 hover:bg-slate-700">
                      <TrendingUp className="h-3 w-3 mr-1" />
                      피드백
                    </Button>
                  </Link>
                  <Link href={`/replay/${session.id}`}>
                    <Button size="sm" variant="outline" className="border-slate-600 text-slate-300 hover:bg-slate-700">
                      <Play className="h-3 w-3 mr-1" />
                      리플레이
                    </Button>
                  </Link>
                  <Button 
                    size="sm" 
                    variant="outline" 
                    onClick={() => setShowConfirm(true)}
                    className="border-red-600/50 text-red-400 hover:bg-red-600/20 hover:border-red-600"
                  >
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="border-blue-500 text-blue-400">진행 중</Badge>
                <Button 
                  size="sm" 
                  variant="outline" 
                  onClick={() => setShowConfirm(true)}
                  className="border-red-600/50 text-red-400 hover:bg-red-600/20"
                >
                  <Trash2 className="h-3 w-3" />
                </Button>
              </div>
            )}
          </div>
        </div>
      </CardHeader>
      
      {session.feedback && (
        <CardContent>
          <p className="text-sm text-slate-400 line-clamp-2">
            {session.feedback.substring(0, 150)}...
          </p>
        </CardContent>
      )}
    </Card>
  )
}

