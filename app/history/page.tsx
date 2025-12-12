import { prisma } from '@/lib/prisma'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ArrowLeft, FileText, MessageSquare } from 'lucide-react'
import Link from 'next/link'
import { getOrCreateGuestUser } from '@/lib/guest-user'
import { InterviewSessionItem } from '@/components/InterviewSessionItem'

export default async function HistoryPage() {
  // 게스트 유저 사용
  const user = await getOrCreateGuestUser()

  const sessions = await prisma.interviewSession.findMany({
    where: { userId: user.id },
    orderBy: { startedAt: 'desc' },
    take: 20,
  })

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 py-8 px-4">
      <div className="container mx-auto max-w-4xl">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Link href="/">
            <Button variant="ghost" size="icon" className="text-slate-400 hover:text-white">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-white">면접 이력</h1>
            <p className="text-slate-400">
              지금까지 진행한 면접 기록을 확인할 수 있습니다
            </p>
          </div>
        </div>

        {sessions.length === 0 ? (
          <Card className="bg-slate-800/50 border-slate-700">
            <CardContent className="py-16 text-center">
              <MessageSquare className="h-16 w-16 text-slate-600 mx-auto mb-4" />
              <p className="text-slate-400 mb-6 text-lg">아직 면접 이력이 없습니다</p>
              <Link href="/upload">
                <Button className="bg-blue-600 hover:bg-blue-700">첫 면접 시작하기</Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {sessions.map((session) => (
              <InterviewSessionItem key={session.id} session={session} />
            ))}
          </div>
        )}
      </div>
    </main>
  )
}
