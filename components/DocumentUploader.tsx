'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Upload, FileText, CheckCircle2, X, AlertCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

interface UploadedDocument {
  id: string
  type: string
  fileName: string
  uploadedAt: string
}

export function DocumentUploader() {
  const router = useRouter()
  const [documents, setDocuments] = useState<UploadedDocument[]>([])
  const [isUploading, setIsUploading] = useState(false)
  const [error, setError] = useState('')
  const [dragActive, setDragActive] = useState<string | null>(null)

  const handleFileUpload = async (file: File, type: string) => {
    setError('')
    setIsUploading(true)

    try {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('documentType', type)

      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || '업로드에 실패했습니다')
      }

      setDocuments([...documents, data.document])
    } catch (err: any) {
      setError(err.message)
    } finally {
      setIsUploading(false)
    }
  }

  const handleDrag = (e: React.DragEvent, type: string | null) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(type)
    } else if (e.type === 'dragleave') {
      setDragActive(null)
    }
  }

  const handleDrop = (e: React.DragEvent, type: string) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(null)

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileUpload(e.dataTransfer.files[0], type)
    }
  }

  const handleRemoveDocument = (id: string) => {
    setDocuments(documents.filter(d => d.id !== id))
  }

  const handleStartInterview = () => {
    if (documents.length === 0) {
      setError('최소 1개의 문서를 업로드해주세요')
      return
    }
    const documentIds = documents.map(d => d.id).join(',')
    router.push(`/interview?documents=${documentIds}`)
  }

  const hasRecordBook = documents.some(d => d.type === '생활기록부')
  const hasStatement = documents.some(d => d.type === '자기소개서')

  return (
    <div className="space-y-6">
      <div className="grid md:grid-cols-2 gap-6">
        {/* 생활기록부 업로드 */}
        <Card className="bg-slate-800/50 border-slate-700">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <FileText className="h-5 w-5 text-blue-400" />
              생활기록부
              {hasRecordBook && <CheckCircle2 className="h-5 w-5 text-green-400" />}
            </CardTitle>
            <CardDescription className="text-slate-400">
              학교 생활기록부를 업로드하세요
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div
              onDragEnter={(e) => handleDrag(e, '생활기록부')}
              onDragLeave={(e) => handleDrag(e, null)}
              onDragOver={(e) => handleDrag(e, '생활기록부')}
              onDrop={(e) => handleDrop(e, '생활기록부')}
              className={`border-2 border-dashed rounded-lg p-8 text-center transition-all ${
                dragActive === '생활기록부' 
                  ? 'border-blue-400 bg-blue-500/10' 
                  : 'border-slate-600 hover:border-slate-500'
              }`}
            >
              <Upload className="mx-auto h-12 w-12 text-slate-500 mb-4" />
              <p className="text-sm text-slate-400 mb-4">
                PDF, DOCX, TXT 파일을 드래그하거나 클릭하여 업로드
              </p>
              <input
                type="file"
                id="file-record"
                accept=".pdf,.doc,.docx,.txt"
                className="hidden"
                onChange={(e) => {
                  if (e.target.files?.[0]) {
                    handleFileUpload(e.target.files[0], '생활기록부')
                  }
                }}
                disabled={isUploading}
              />
              <Label htmlFor="file-record">
                <Button 
                  variant="outline" 
                  disabled={isUploading} 
                  asChild
                  className="border-slate-600 text-slate-300 hover:bg-slate-700"
                >
                  <span>{isUploading ? '업로드 중...' : '파일 선택'}</span>
                </Button>
              </Label>
            </div>
          </CardContent>
        </Card>

        {/* 자기소개서 업로드 */}
        <Card className="bg-slate-800/50 border-slate-700">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <FileText className="h-5 w-5 text-cyan-400" />
              자기소개서
              {hasStatement && <CheckCircle2 className="h-5 w-5 text-green-400" />}
            </CardTitle>
            <CardDescription className="text-slate-400">
              자기소개서를 업로드하세요
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div
              onDragEnter={(e) => handleDrag(e, '자기소개서')}
              onDragLeave={(e) => handleDrag(e, null)}
              onDragOver={(e) => handleDrag(e, '자기소개서')}
              onDrop={(e) => handleDrop(e, '자기소개서')}
              className={`border-2 border-dashed rounded-lg p-8 text-center transition-all ${
                dragActive === '자기소개서' 
                  ? 'border-cyan-400 bg-cyan-500/10' 
                  : 'border-slate-600 hover:border-slate-500'
              }`}
            >
              <Upload className="mx-auto h-12 w-12 text-slate-500 mb-4" />
              <p className="text-sm text-slate-400 mb-4">
                PDF, DOCX, TXT 파일을 드래그하거나 클릭하여 업로드
              </p>
              <input
                type="file"
                id="file-statement"
                accept=".pdf,.doc,.docx,.txt"
                className="hidden"
                onChange={(e) => {
                  if (e.target.files?.[0]) {
                    handleFileUpload(e.target.files[0], '자기소개서')
                  }
                }}
                disabled={isUploading}
              />
              <Label htmlFor="file-statement">
                <Button 
                  variant="outline" 
                  disabled={isUploading} 
                  asChild
                  className="border-slate-600 text-slate-300 hover:bg-slate-700"
                >
                  <span>{isUploading ? '업로드 중...' : '파일 선택'}</span>
                </Button>
              </Label>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 에러 메시지 */}
      {error && (
        <div className="rounded-lg bg-red-500/20 border border-red-500/50 p-4 flex items-center gap-3">
          <AlertCircle className="h-5 w-5 text-red-400 flex-shrink-0" />
          <p className="text-sm text-red-300">{error}</p>
        </div>
      )}

      {/* 업로드된 문서 목록 */}
      {documents.length > 0 && (
        <Card className="bg-slate-800/50 border-slate-700">
          <CardHeader>
            <CardTitle className="text-white">업로드된 문서</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {documents.map((doc) => (
                <div
                  key={doc.id}
                  className="flex items-center justify-between p-4 bg-slate-700/50 border border-slate-600 rounded-lg"
                >
                  <div className="flex items-center gap-3">
                    <CheckCircle2 className="h-5 w-5 text-green-400" />
                    <div>
                      <p className="font-medium text-white">{doc.fileName}</p>
                      <p className="text-sm text-slate-400">
                        {new Date(doc.uploadedAt).toLocaleString('ko-KR')}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge 
                      variant="outline" 
                      className={doc.type === '생활기록부' 
                        ? 'border-blue-500 text-blue-400' 
                        : 'border-cyan-500 text-cyan-400'
                      }
                    >
                      {doc.type}
                    </Badge>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleRemoveDocument(doc.id)}
                      className="text-slate-400 hover:text-red-400 hover:bg-red-500/10"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* 면접 시작 버튼 */}
      <div className="flex justify-center pt-4">
        <Button
          size="lg"
          onClick={handleStartInterview}
          disabled={documents.length === 0 || isUploading}
          className="text-lg px-12 py-6 bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 shadow-lg shadow-blue-500/25 disabled:opacity-50"
        >
          면접 시작하기
        </Button>
      </div>

      {/* 도움말 */}
      {documents.length === 0 && (
        <div className="text-center text-slate-500 text-sm">
          최소 1개의 문서를 업로드하면 면접을 시작할 수 있습니다
        </div>
      )}
    </div>
  )
}
