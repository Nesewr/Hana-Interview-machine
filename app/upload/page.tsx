import { DocumentUploader } from '@/components/DocumentUploader'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { ArrowLeft } from 'lucide-react'

export default function UploadPage() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900">
      <div className="container mx-auto py-8 px-4 max-w-5xl">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Link href="/">
            <Button variant="ghost" size="icon" className="text-slate-400 hover:text-white">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-white">문서 업로드</h1>
            <p className="text-slate-400">
              생활기록부와 자기소개서를 업로드하여 AI 면접 훈련을 시작하세요
            </p>
          </div>
        </div>
        
        <DocumentUploader />
      </div>
    </main>
  )
}
