'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { TrendingUp, TrendingDown, Award } from 'lucide-react'

interface FeedbackReportProps {
  feedback: string
  scores: {
    답변_논리성?: number
    근거_충분성?: number
    질문_이해도?: number
    자기_성찰?: number
    [key: string]: number | undefined
  }
}

export function FeedbackReport({ feedback, scores }: FeedbackReportProps) {
  const scoreEntries = Object.entries(scores).filter(([, v]) => v !== undefined)
  const averageScore = scoreEntries.length > 0
    ? scoreEntries.reduce((a, [, b]) => a + (b || 0), 0) / scoreEntries.length
    : 0

  const scoreLabels: Record<string, string> = {
    답변_논리성: '답변 논리성',
    근거_충분성: '근거 충분성',
    질문_이해도: '질문 이해도',
    자기_성찰: '자기 성찰',
  }

  const getGrade = (score: number) => {
    if (score >= 9) return { grade: 'A+', label: '매우 우수', color: 'text-green-400' }
    if (score >= 8) return { grade: 'A', label: '우수', color: 'text-green-400' }
    if (score >= 7) return { grade: 'B+', label: '양호', color: 'text-blue-400' }
    if (score >= 6) return { grade: 'B', label: '보통', color: 'text-blue-400' }
    if (score >= 5) return { grade: 'C', label: '노력 필요', color: 'text-yellow-400' }
    return { grade: 'D', label: '많은 노력 필요', color: 'text-red-400' }
  }

  const gradeInfo = getGrade(averageScore)

  return (
    <div className="space-y-6">
      {/* 종합 점수 */}
      <Card className="bg-slate-800/50 border-slate-700">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <Award className="h-5 w-5 text-yellow-400" />
            종합 평가
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between mb-8">
            <div className="text-center">
              <div className="text-7xl font-bold text-white mb-2">
                {averageScore.toFixed(1)}
              </div>
              <div className="text-sm text-slate-400">/ 10.0</div>
            </div>
            <div className="text-center">
              <div className={`text-6xl font-bold ${gradeInfo.color}`}>
                {gradeInfo.grade}
              </div>
              <div className="text-sm text-slate-400">{gradeInfo.label}</div>
            </div>
          </div>
          
          <div className="space-y-4">
            {scoreEntries.map(([key, value]) => {
              const score = value || 0
              return (
                <div key={key}>
                  <div className="flex justify-between mb-2">
                    <span className="text-sm font-medium text-slate-300">
                      {scoreLabels[key] || key}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-white">{score}/10</span>
                      {score >= 7 ? (
                        <TrendingUp className="h-4 w-4 text-green-400" />
                      ) : score >= 5 ? (
                        <span className="w-4" />
                      ) : (
                        <TrendingDown className="h-4 w-4 text-red-400" />
                      )}
                    </div>
                  </div>
                  <Progress 
                    value={score * 10} 
                    className="h-3 bg-slate-700"
                  />
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>

      {/* 상세 피드백 */}
      <Card className="bg-slate-800/50 border-slate-700">
        <CardHeader>
          <CardTitle className="text-white">상세 피드백</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="prose prose-invert prose-sm max-w-none">
            <div className="whitespace-pre-wrap text-slate-300 leading-relaxed">
              {feedback}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 등급 안내 */}
      <Card className="bg-gradient-to-r from-blue-600/20 to-cyan-600/20 border-blue-500/30">
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm text-blue-300 mb-1">예상 등급</div>
              <div className="text-2xl font-bold text-white">{gradeInfo.label}</div>
            </div>
            <Badge
              className={`text-2xl px-6 py-3 ${
                averageScore >= 7 
                  ? 'bg-green-500/20 text-green-400 border-green-500/50' 
                  : averageScore >= 5 
                  ? 'bg-yellow-500/20 text-yellow-400 border-yellow-500/50'
                  : 'bg-red-500/20 text-red-400 border-red-500/50'
              }`}
              variant="outline"
            >
              {gradeInfo.grade}
            </Badge>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
