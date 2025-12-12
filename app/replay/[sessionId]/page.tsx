'use client'

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Play, Pause, SkipForward, SkipBack, Home } from 'lucide-react';
import Link from 'next/link';

export default function ReplayPage() {
  const params = useParams();
  const router = useRouter();
  const sessionId = params.sessionId as string;
  
  const [session, setSession] = useState<any>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  
  useEffect(() => {
    fetch(`/api/interview/session/${sessionId}`)
      .then(res => res.json())
      .then(data => {
        if (data.error) {
          alert(data.error);
          router.push('/history');
          return;
        }
        setSession(data);
        setIsLoading(false);
      })
      .catch(err => {
        console.error('세션 로드 오류:', err);
        router.push('/history');
      });
  }, [sessionId, router]);
  
  useEffect(() => {
    if (!isPlaying || !session) return;
    
    const transcript = JSON.parse(session.transcript || '[]');
    if (currentIndex >= transcript.length - 1) {
      setIsPlaying(false);
      return;
    }
    
    const timer = setTimeout(() => {
      setCurrentIndex(prev => Math.min(transcript.length - 1, prev + 1));
    }, 2000);
    
    return () => clearTimeout(timer);
  }, [isPlaying, currentIndex, session]);
  
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900">
        <div className="text-white">로딩 중...</div>
      </div>
    );
  }
  
  if (!session) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900">
        <div className="text-white">세션을 찾을 수 없습니다</div>
      </div>
    );
  }
  
  const transcript = JSON.parse(session.transcript || '[]').filter((msg: any) => msg.role !== 'system');
  const answerQuality = JSON.parse(session.answerQuality || '[]');
  
  const currentMessage = transcript[currentIndex];
  const currentQuality = currentMessage?.role === 'user' 
    ? answerQuality.find((q: any) => q.answer === currentMessage.content)
    : null;
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 py-12 px-4">
      <div className="container mx-auto max-w-4xl">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold text-white">면접 리플레이</h1>
          <Link href="/history">
            <Button variant="outline" className="border-slate-600">
              <Home className="h-4 w-4 mr-2" />
              이력으로
            </Button>
          </Link>
        </div>

        <Card className="bg-slate-800/80 border-slate-700 mb-6">
          <CardContent className="p-6">
            {/* 진행 바 */}
            <div className="mb-6">
              <div className="flex items-center justify-between text-sm text-slate-400 mb-2">
                <span>{currentIndex + 1} / {transcript.length}</span>
                <span>{Math.floor((currentIndex / Math.max(transcript.length - 1, 1)) * 100)}%</span>
              </div>
              <div className="w-full bg-slate-700 rounded-full h-2">
                <div
                  className="bg-gradient-to-r from-blue-500 to-cyan-500 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${(currentIndex / Math.max(transcript.length - 1, 1)) * 100}%` }}
                />
              </div>
            </div>
            
            {/* 현재 메시지 */}
            {currentMessage && (
              <div className="mb-6 p-6 bg-slate-700/50 rounded-lg min-h-[300px]">
                {currentMessage.role === 'assistant' && (
                  <div className="flex items-center gap-2 mb-3">
                    <Badge className="bg-blue-500/20 text-blue-400">
                      {currentMessage.type || '질문'}
                    </Badge>
                    {currentMessage.depth > 0 && (
                      <Badge variant="outline" className="border-yellow-500 text-yellow-400">
                        꼬리질문 {currentMessage.depth}단계
                      </Badge>
                    )}
                    {currentMessage.topic && (
                      <Badge variant="outline" className="border-slate-500 text-slate-400">
                        {currentMessage.topic}
                      </Badge>
                    )}
                  </div>
                )}
                
                <p className="text-lg font-semibold mb-3 text-white">
                  {currentMessage.role === 'assistant' ? '면접관' : '학생'} :
                </p>
                <p className="text-slate-200 leading-relaxed whitespace-pre-wrap">
                  {currentMessage.content}
                </p>
                
                {/* 답변 분석 */}
                {currentQuality && currentQuality.analysis && (
                  <div className="mt-6 p-4 bg-slate-800/70 rounded border border-slate-600">
                    <h4 className="font-semibold mb-3 text-slate-200">답변 분석</h4>
                    <div className="flex gap-2 mb-3 flex-wrap">
                      <Badge variant={currentQuality.analysis.strengths?.구조 >= 7 ? 'default' : 'destructive'}>
                        구조 {currentQuality.analysis.strengths?.구조}/10
                      </Badge>
                      <Badge variant={currentQuality.analysis.strengths?.구체성 >= 7 ? 'default' : 'destructive'}>
                        구체성 {currentQuality.analysis.strengths?.구체성}/10
                      </Badge>
                      <Badge variant={currentQuality.analysis.strengths?.논리성 >= 7 ? 'default' : 'destructive'}>
                        논리성 {currentQuality.analysis.strengths?.논리성}/10
                      </Badge>
                      {currentQuality.analysis.strengths?.두괄식 && (
                        <Badge className="bg-green-500/20 text-green-400">
                          두괄식 ✓
                        </Badge>
                      )}
                    </div>
                    
                    {currentQuality.analysis.weakPoints && (
                      <>
                        {currentQuality.analysis.weakPoints.추상적표현?.length > 0 && (
                          <p className="text-sm text-red-400 mb-1">
                            추상적 표현: {currentQuality.analysis.weakPoints.추상적표현.join(', ')}
                          </p>
                        )}
                        {currentQuality.analysis.weakPoints.근거부족?.length > 0 && (
                          <p className="text-sm text-orange-400 mb-1">
                            근거 부족: {currentQuality.analysis.weakPoints.근거부족.join(', ')}
                          </p>
                        )}
                      </>
                    )}
                    
                    {currentQuality.analysis.suggestedAttack && (
                      <p className="text-sm text-yellow-400 mt-2">
                        → 다음 공격 포인트: {currentQuality.analysis.suggestedAttack}
                      </p>
                    )}
                  </div>
                )}
              </div>
            )}
            
            {/* 컨트롤 */}
            <div className="flex items-center justify-center gap-4">
              <Button
                variant="outline"
                size="icon"
                onClick={() => setCurrentIndex(Math.max(0, currentIndex - 1))}
                disabled={currentIndex === 0}
                className="border-slate-600"
              >
                <SkipBack className="h-4 w-4" />
              </Button>
              
              <Button
                variant="outline"
                size="icon"
                onClick={() => setIsPlaying(!isPlaying)}
                className="border-slate-600 w-12 h-12"
              >
                {isPlaying ? (
                  <Pause className="h-5 w-5" />
                ) : (
                  <Play className="h-5 w-5" />
                )}
              </Button>
              
              <Button
                variant="outline"
                size="icon"
                onClick={() => setCurrentIndex(Math.min(transcript.length - 1, currentIndex + 1))}
                disabled={currentIndex === transcript.length - 1}
                className="border-slate-600"
              >
                <SkipForward className="h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
        
        {/* 대화 목록 */}
        <Card className="bg-slate-800/80 border-slate-700">
          <CardHeader>
            <CardTitle className="text-white">전체 대화 목록</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {transcript.map((msg: any, index: number) => (
                <button
                  key={index}
                  onClick={() => setCurrentIndex(index)}
                  className={`w-full text-left p-3 rounded transition-colors ${
                    index === currentIndex
                      ? 'bg-blue-600/30 border border-blue-500'
                      : 'bg-slate-700/30 hover:bg-slate-700/50'
                  }`}
                >
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs text-slate-400">
                      {msg.role === 'assistant' ? '면접관' : '학생'}
                    </span>
                    {msg.type && (
                      <Badge variant="outline" className="text-xs">
                        {msg.type}
                      </Badge>
                    )}
                    {msg.depth > 0 && (
                      <Badge variant="outline" className="text-xs border-yellow-500 text-yellow-400">
                        {msg.depth}단계
                      </Badge>
                    )}
                  </div>
                  <p className="text-sm text-slate-200 line-clamp-2">
                    {msg.content}
                  </p>
                </button>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

