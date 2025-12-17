import type { Metadata } from "next"
import { Noto_Sans_KR } from "next/font/google"
import "./globals.css"

const notoSansKR = Noto_Sans_KR({ 
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-noto-sans-kr",
})

export const metadata: Metadata = {
  title: "하나고 AI 면접 훈련",
  description: "생활기록부와 자기소개서 기반 AI 면접관 훈련 서비스",
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="ko">
      <body className={notoSansKR.className}>
        <div className="flex flex-col min-h-screen">
          <main className="flex-1">
            {children}
          </main>
          <footer className="border-t bg-muted/40 py-6 mt-auto">
            <div className="container mx-auto px-4">
              <div className="flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-muted-foreground">
                <div className="flex flex-col items-center md:items-start gap-1">
                  <p className="font-medium text-foreground">하나고 AI 면접 훈련 시뮬레이터</p>
                  <p>© 2024 All rights reserved.</p>
                </div>
                <div className="flex flex-col items-center md:items-end gap-1">
                  <p className="font-medium text-foreground">개발자: 김규민</p>
                  <a 
                    href="mailto:gimgyumingim88@gmail.com" 
                    className="hover:text-foreground transition-colors"
                  >
                    gimgyumingim88@gmail.com
                  </a>
                </div>
              </div>
            </div>
          </footer>
        </div>
      </body>
    </html>
  )
}
