# ✅ Vercel 배포 체크리스트

배포 전 필수 확인 사항 및 단계별 가이드

---

## 📋 배포 전 체크리스트

### ✅ 완료된 사항

- [x] Prisma 스키마 PostgreSQL로 변경
- [x] `env.example` 파일 생성
- [x] `vercel.json` 설정 파일 생성
- [x] `.gitignore` 업데이트 (데이터베이스, 임시 파일)
- [x] 빌드 테스트 성공 (`npm run build`)
- [x] 배포 가이드 문서 작성 (`DEPLOYMENT.md`)
- [x] README 업데이트 (배포 정보 추가)

### 🔄 배포 시 필요한 작업

- [ ] GitHub 저장소 생성 및 코드 푸시
- [ ] Vercel 계정 생성/로그인
- [ ] OpenAI API 키 발급
- [ ] NextAuth Secret 생성
- [ ] Vercel 프로젝트 생성
- [ ] Vercel Postgres 추가
- [ ] Vercel Blob 추가
- [ ] 환경 변수 설정
- [ ] 첫 배포 실행
- [ ] 데이터베이스 초기화
- [ ] 기능 테스트

---

## 🚀 빠른 배포 가이드 (5분)

### 1️⃣ OpenAI API 키 준비

```bash
# https://platform.openai.com/api-keys 에서 API 키 발급
# sk-로 시작하는 키 복사
```

### 2️⃣ NextAuth Secret 생성

```bash
openssl rand -base64 32
# 출력된 문자열 복사 (예: dGhpc2lzYXNlY3JldGtleQ==)
```

### 3️⃣ GitHub 푸시

```bash
cd /Users/kone/Documents/kone/km_intviewAI

# Git 초기화 (이미 되어 있으면 스킵)
git init
git add .
git commit -m "feat: 하나고 면접 AI 시뮬레이터 초기 버전"

# GitHub 저장소 생성 후
git remote add origin https://github.com/[username]/[repo].git
git branch -M main
git push -u origin main
```

### 4️⃣ Vercel 배포

1. https://vercel.com 접속 → GitHub 로그인
2. **New Project** → GitHub 저장소 선택
3. **아직 Deploy 누르지 말기!** ⚠️

### 5️⃣ Vercel Storage 추가

#### Postgres 추가
1. 프로젝트 → **Storage** 탭
2. **Create Database** → **Postgres** 선택
3. 이름: `interview-db`
4. **Create** → `DATABASE_URL` 자동 생성 ✅

#### Blob 추가
1. **Storage** 탭
2. **Create Database** → **Blob** 선택
3. 이름: `interview-files`
4. **Create** → `BLOB_READ_WRITE_TOKEN` 자동 생성 ✅

### 6️⃣ 환경 변수 설정

**Settings** → **Environment Variables** → 다음 추가:

```bash
# OpenAI (필수)
OPENAI_API_KEY=sk-your-key-here

# NextAuth (필수)
NEXTAUTH_SECRET=your-generated-secret-here
NEXTAUTH_URL=https://your-app.vercel.app  # 임시, 배포 후 업데이트

# Vercel이 자동 생성한 것 확인
DATABASE_URL=postgresql://...  # ✅ 이미 추가됨
BLOB_READ_WRITE_TOKEN=vercel_blob_...  # ✅ 이미 추가됨
```

**적용 범위**: Production, Preview, Development 모두 체크 ✅

### 7️⃣ 배포 실행

**Deployments** 탭 → **Deploy** 버튼

또는 GitHub 푸시:
```bash
git push
# Vercel이 자동으로 배포 시작
```

### 8️⃣ 데이터베이스 초기화

배포 성공 후:

```bash
# Vercel CLI 설치
npm i -g vercel

# 프로젝트 연결
vercel link

# 환경 변수 가져오기
vercel env pull .env.production

# Prisma 마이그레이션
DATABASE_URL="postgresql://..." npx prisma db push
```

또는 Vercel 대시보드에서:
1. **Settings** → **Functions**
2. 터미널에서 직접 실행

### 9️⃣ 환경 변수 업데이트

배포 완료 후 실제 URL로 업데이트:

```bash
# 실제 배포 URL 확인 (예: https://interview-ai.vercel.app)
NEXTAUTH_URL=https://your-actual-url.vercel.app
```

**Settings** → **Environment Variables** → `NEXTAUTH_URL` 수정 → **Save** → **Redeploy**

### 🔟 기능 테스트

배포된 URL에서 테스트:

- [ ] 홈페이지 로딩
- [ ] 문서 업로드 (PDF/DOCX)
- [ ] 면접 모드 선택
- [ ] 면접 시작 및 진행
- [ ] 텍스트 답변
- [ ] 음성 답변 (브라우저 권한 필요)
- [ ] 피드백 확인
- [ ] 이력 조회
- [ ] 리플레이

---

## 🐛 문제 해결

### 빌드 실패: Prisma 오류

```bash
Error: Cannot find module '@prisma/client'
```

**해결**: `package.json` 확인

```json
{
  "scripts": {
    "postinstall": "prisma generate"
  }
}
```

### 데이터베이스 연결 오류

```bash
Error: Can't reach database server
```

**해결**:
1. Vercel Postgres가 생성되었는지 확인
2. `DATABASE_URL` 환경 변수 확인
3. 연결 풀링 추가: `?pgbouncer=true&connection_limit=1`

### OpenAI API 오류

```bash
Error: Incorrect API key provided
```

**해결**:
1. `OPENAI_API_KEY` 환경 변수 확인
2. OpenAI 계정 크레딧 잔액 확인
3. API 키 유효성 확인

### 파일 업로드 실패

```bash
Error: BLOB_READ_WRITE_TOKEN is not defined
```

**해결**:
1. Vercel Blob Storage 생성 확인
2. 환경 변수 `BLOB_READ_WRITE_TOKEN` 확인

---

## 💰 예상 비용

### Vercel 무료 플랜

| 항목 | 무료 한도 | 초과 시 |
|------|-----------|---------|
| 호스팅 | 100GB 대역폭/월 | $20/100GB |
| Postgres | 256MB | $20/월 (2GB) |
| Blob | 1GB | $0.15/GB |

### OpenAI API (사용량 기반)

| 모델 | 가격 |
|------|------|
| GPT-4o | $5 / 1M input tokens<br>$15 / 1M output tokens |
| Whisper | $0.006 / 분 |

**예상 월 비용 (100명 사용)**:
- Vercel: **$0** (무료 플랜 충분)
- OpenAI: **$150-200**
  - 면접 300회 × $0.5-1 = $150-300
  - 음성 인식: $50

---

## 📊 배포 상태 모니터링

### Vercel Analytics

- 페이지 조회수
- 응답 시간
- 오류율

### Vercel Logs

- 실시간 서버 로그
- API 요청 추적
- 오류 스택 트레이스

---

## 🎉 배포 완료!

모든 체크리스트를 완료하면 배포 완료입니다!

**다음 단계:**
- [ ] 실제 사용자 테스트
- [ ] 피드백 수집
- [ ] 기능 개선
- [ ] 커스텀 도메인 연결 (선택)

**도움이 필요하면:**
- 📖 [상세 가이드](./DEPLOYMENT.md)
- 🌐 [Vercel 문서](https://vercel.com/docs)
- 🤖 [OpenAI 문서](https://platform.openai.com/docs)

---

**작성일**: 2024년 12월 12일
**버전**: 1.0.0

