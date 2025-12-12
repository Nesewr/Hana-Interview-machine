'use client'

import { useEffect, useState, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { InterviewRoom } from '@/components/InterviewRoom'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Label } from '@/components/ui/label'
import { HANA_SCENARIOS } from '@/lib/scenarios/hana-scenarios'

function InterviewPageContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const documentIds = searchParams.get('documents')?.split(',') || []
  
  const [showModeSelection, setShowModeSelection] = useState(true)
  const [selectedScenario, setSelectedScenario] = useState(HANA_SCENARIOS[2].id) // 균형 모드 기본

  useEffect(() => {
    if (!documentIds || documentIds.length === 0) {
      router.push('/upload')
    }
  }, [documentIds, router])

  const handleStart = () => {
    setShowModeSelection(false)
  }

  const scenario = HANA_SCENARIOS.find(s => s.id === selectedScenario) || HANA_SCENARIOS[2]

  if (showModeSelection) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 py-12 px-4">
        <div className="container mx-auto max-w-3xl">
          <Card className="bg-slate-800/80 border-slate-700">
            <CardHeader>
              <CardTitle className="text-2xl text-white">면접 모드 선택</CardTitle>
              <p className="text-sm text-slate-400 mt-2">
                어떤 스타일로 면접을 진행할지 선택하세요
              </p>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* 현재 선택된 모드 표시 */}
              <div className="bg-blue-900/30 border border-blue-700/50 rounded-lg p-3">
                <p className="text-sm text-blue-300">
                  <span className="font-semibold">선택된 모드:</span>{' '}
                  {HANA_SCENARIOS.find(s => s.id === selectedScenario)?.name || '없음'}
                </p>
              </div>

              <RadioGroup
                value={selectedScenario}
                onValueChange={setSelectedScenario}
                className="space-y-3"
              >
                {HANA_SCENARIOS.map((s) => {
                  const isSelected = selectedScenario === s.id
                  
                  return (
                    <div 
                      key={s.id} 
                      className={`relative rounded-lg border-2 transition-all duration-200 ${
                        isSelected 
                          ? 'border-blue-500 bg-blue-900/30 shadow-lg shadow-blue-500/20' 
                          : 'border-slate-700 bg-slate-800/30 hover:border-slate-600 hover:bg-slate-800/50'
                      }`}
                    >
                      <Label 
                        htmlFor={s.id} 
                        className="flex items-start gap-4 p-4 cursor-pointer"
                      >
                        <div className="flex items-center h-6">
                          <RadioGroupItem 
                            value={s.id} 
                            id={s.id} 
                            className={`border-2 ${
                              isSelected 
                                ? 'border-blue-500 bg-blue-500' 
                                : 'border-slate-500'
                            }`}
                          />
                        </div>
                        
                        <div className="flex-1 space-y-2">
                          <div className="flex items-center gap-2">
                            <span className={`font-semibold ${
                              isSelected ? 'text-blue-300' : 'text-white'
                            }`}>
                              {s.name}
                            </span>
                            <span className={`text-xs px-2 py-1 rounded font-medium ${
                              s.mode === 'aggressive' 
                                ? 'bg-red-500/30 text-red-300 border border-red-500/50'
                                : s.mode === 'gentle'
                                ? 'bg-green-500/30 text-green-300 border border-green-500/50'
                                : 'bg-blue-500/30 text-blue-300 border border-blue-500/50'
                            }`}>
                              {s.mode === 'aggressive' ? '압박' : s.mode === 'gentle' ? '편안' : '보통'}
                            </span>
                          </div>
                          
                          <p className={`text-sm ${
                            isSelected ? 'text-slate-300' : 'text-slate-400'
                          }`}>
                            {s.description}
                          </p>
                          
                          <ul className={`text-xs space-y-1 ${
                            isSelected ? 'text-slate-400' : 'text-slate-500'
                          }`}>
                            {s.characteristics.map((c, i) => (
                              <li key={i} className="flex items-start gap-1">
                                <span className={isSelected ? 'text-blue-400' : 'text-slate-600'}>•</span>
                                <span>{c}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                        
                        {isSelected && (
                          <div className="absolute top-2 right-2">
                            <div className="bg-blue-500 text-white text-xs px-2 py-1 rounded-full font-medium">
                              선택됨 ✓
                            </div>
                          </div>
                        )}
                      </Label>
                    </div>
                  )
                })}
              </RadioGroup>

              <Button
                size="lg"
                className="w-full bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-lg font-semibold shadow-lg"
                onClick={handleStart}
              >
                {HANA_SCENARIOS.find(s => s.id === selectedScenario)?.name} 모드로 면접 시작 →
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <InterviewRoom 
      documentIds={documentIds}
      mode={scenario.mode}
      style={scenario.style}
      focus={scenario.focus}
    />
  )
}

export default function InterviewPage() {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900">
        <div className="text-white">로딩 중...</div>
      </div>
    }>
      <InterviewPageContent />
    </Suspense>
  )
}
