# 🚀 Vercel 배포 가이드

하나고 면접 훈련 AI 시뮬레이터를 Vercel에 배포하는 완전한 가이드입니다.

## 📋 목차

1. [사전 준비](#사전-준비)
2. [GitHub 설정](#github-설정)
3. [Vercel 프로젝트 생성](#vercel-프로젝트-생성)
4. [데이터베이스 설정](#데이터베이스-설정)
5. [파일 저장소 설정](#파일-저장소-설정)
6. [환경 변수 설정](#환경-변수-설정)
7. [배포 실행](#배포-실행)
8. [배포 후 확인](#배포-후-확인)
9. [문제 해결](#문제-해결)

---

## 📦 사전 준비

### 필수 계정

- [x] **GitHub 계정** - 코드 저장소
- [x] **Vercel 계정** - 호스팅 플랫폼 (GitHub으로 가입 권장)
- [x] **OpenAI 계정** - API 키 발급 (유료, 크레딧 필요)

### 준비해야 할 것

1. **OpenAI API Key**
   - https://platform.openai.com/api-keys 접속
   - "Create new secret key" 클릭
   - 생성된 키 복사 (sk-로 시작)
   - ⚠️ 한 번만 표시되므로 안전하게 보관!

2. **NextAuth Secret 생성**
   ```bash
   # 터미널에서 실행
   openssl rand -base64 32
   ```
   - 생성된 문자열 복사 (나중에 사용)

---

## 🗂️ GitHub 설정

### 1. GitHub 저장소 생성

```bash
# 프로젝트 디렉토리에서
git init
git add .
git commit -m "Initial commit: 하나고 면접 AI 시뮬레이터"

# GitHub에서 새 저장소 생성 후
git remote add origin https://github.com/[사용자명]/[저장소명].git
git branch -M main
git push -u origin main
```

### 2. .gitignore 확인

다음 파일들이 `.gitignore`에 포함되어 있는지 확인:

```
.env.local
.env
.env*.local
/node_modules
/prisma/dev.db
/prisma/dev.db-journal
```

---

## 🌐 Vercel 프로젝트 생성

### 1. Vercel 로그인

1. https://vercel.com 접속
2. GitHub 계정으로 로그인

### 2. 새 프로젝트 생성

1. **"Add New..."** → **"Project"** 클릭
2. GitHub 저장소 선택
3. **Framework Preset**: Next.js (자동 감지)
4. **Root Directory**: `/` (기본값)
5. **Build Command**: `prisma generate && next build`
6. **Install Command**: `npm install`
7. 아직 **Deploy** 누르지 말고 **Environment Variables** 설정 먼저!

---

## 🗄️ 데이터베이스 설정

Vercel Postgres를 사용합니다 (무료 플랜: 256MB).

### 1. Vercel Postgres 생성

1. Vercel 프로젝트 대시보드로 이동
2. **Storage** 탭 클릭
3. **Create Database** 클릭
4. **Postgres** 선택
5. 데이터베이스 이름 입력 (예: `interview-db`)
6. **Create** 클릭
7. 자동으로 `DATABASE_URL` 환경 변수가 생성됨 ✅

### 2. 데이터베이스 초기화

```bash
# 로컬에서 Vercel 환경 변수 가져오기
npx vercel env pull .env.production

# Prisma 마이그레이션
npx prisma db push
```

또는 Vercel CLI 없이:

```bash
# DATABASE_URL을 직접 설정
DATABASE_URL="postgresql://..." npx prisma db push
```

---

## 📁 파일 저장소 설정

Vercel Blob을 사용합니다 (무료 플랜: 1GB).

### 1. Vercel Blob 생성

1. Vercel 프로젝트 대시보드 → **Storage** 탭
2. **Create Database** 클릭
3. **Blob** 선택
4. 스토리지 이름 입력 (예: `interview-uploads`)
5. **Create** 클릭
6. 자동으로 `BLOB_READ_WRITE_TOKEN` 환경 변수가 생성됨 ✅

---

## 🔐 환경 변수 설정

### Vercel 대시보드에서 설정

1. Vercel 프로젝트 → **Settings** → **Environment Variables**
2. 다음 변수들을 추가:

#### 필수 환경 변수

| 변수명 | 값 | 설명 |
|--------|-----|------|
| `DATABASE_URL` | `postgresql://...` | Vercel Postgres에서 자동 생성 |
| `OPENAI_API_KEY` | `sk-...` | OpenAI API 키 |
| `NEXTAUTH_SECRET` | `[생성된 32자 문자열]` | openssl rand -base64 32 |
| `NEXTAUTH_URL` | `https://your-app.vercel.app` | 배포 후 실제 URL로 업데이트 |
| `BLOB_READ_WRITE_TOKEN` | `vercel_blob_...` | Vercel Blob에서 자동 생성 |

### 환경별 설정

- **Production**: 프로덕션 배포용
- **Preview**: PR 및 브랜치 배포용
- **Development**: 로컬 개발용

모든 환경에 동일하게 설정 권장.

---

## 🚀 배포 실행

### 1. 첫 배포

```bash
# GitHub에 푸시
git add .
git commit -m "Add deployment configuration"
git push

# Vercel이 자동으로 빌드 & 배포 시작
```

또는 Vercel CLI 사용:

```bash
# Vercel CLI 설치
npm i -g vercel

# 배포
vercel --prod
```

### 2. 배포 진행 상황 확인

1. Vercel 대시보드 → **Deployments** 탭
2. 최신 배포 클릭
3. 빌드 로그 확인

### 3. 예상 빌드 시간

- **첫 배포**: 3-5분
- **이후 배포**: 1-3분

---

## ✅ 배포 후 확인

### 1. 배포 URL 확인

Vercel 대시보드에서 배포 URL 확인:
- 예: `https://your-app.vercel.app`

### 2. 기능 테스트

#### ✅ 체크리스트

- [ ] 홈페이지 로딩
- [ ] 문서 업로드 (생활기록부/자기소개서)
- [ ] 면접 모드 선택
- [ ] 면접 시작
- [ ] 음성 녹음 (브라우저 권한 필요)
- [ ] 텍스트 답변 제출
- [ ] 꼬리질문 생성
- [ ] 면접 종료
- [ ] 피드백 생성
- [ ] 면접 이력 조회
- [ ] 리플레이 기능

### 3. 환경 변수 업데이트

`NEXTAUTH_URL`을 실제 배포 URL로 업데이트:

1. Vercel 대시보드 → **Settings** → **Environment Variables**
2. `NEXTAUTH_URL` 편집
3. 값을 `https://your-actual-app.vercel.app`로 변경
4. **Save**
5. **Redeploy** (자동 재배포)

---

## 🔍 문제 해결

### 빌드 실패

#### 1. Prisma 관련 오류

```
Error: Cannot find module '@prisma/client'
```

**해결책:**
```json
// package.json
{
  "scripts": {
    "postinstall": "prisma generate"
  }
}
```

#### 2. 데이터베이스 연결 오류

```
Error: Can't reach database server
```

**해결책:**
- `DATABASE_URL` 환경 변수 확인
- Vercel Postgres 연결 문자열 확인
- 연결 풀링 설정: `?pgbouncer=true&connection_limit=1`

#### 3. OpenAI API 오류

```
Error: Incorrect API key provided
```

**해결책:**
- `OPENAI_API_KEY` 환경 변수 확인
- OpenAI 계정 크레딧 잔액 확인
- API 키가 유효한지 확인

### 런타임 오류

#### 1. 파일 업로드 실패

```
Error: BLOB_READ_WRITE_TOKEN is not defined
```

**해결책:**
- Vercel Blob Storage 생성
- 환경 변수 `BLOB_READ_WRITE_TOKEN` 확인

#### 2. 면접 세션 생성 실패

```
Error: 세션을 찾을 수 없습니다
```

**해결책:**
- 데이터베이스 초기화 확인: `npx prisma db push`
- 게스트 유저 생성 로직 확인

#### 3. Whisper API 타임아웃

```
Error: Request timeout
```

**해결책:**
- `vercel.json`에서 함수 타임아웃 증가:
```json
{
  "functions": {
    "app/api/**/*.ts": {
      "maxDuration": 60
    }
  }
}
```

### 성능 최적화

#### 1. 빌드 속도 개선

```json
// next.config.js
module.exports = {
  experimental: {
    outputFileTracingIncludes: {
      '/api/**/*': ['./node_modules/**/*.wasm', './node_modules/**/*.node']
    }
  }
}
```

#### 2. API 응답 속도 개선

- OpenAI API 타임아웃 설정
- 데이터베이스 쿼리 최적화
- Edge Functions 사용 고려

---

## 💰 비용 예상

### 무료 플랜 기준

| 서비스 | 무료 제한 | 초과 시 비용 |
|--------|-----------|--------------|
| **Vercel Hosting** | 100GB 대역폭/월 | $20/100GB |
| **Vercel Postgres** | 256MB 저장소 | $20/월 (2GB) |
| **Vercel Blob** | 1GB 저장소 | $0.15/GB/월 |
| **OpenAI GPT-4o** | 사용량 기반 | $5.00 / 1M input tokens<br>$15.00 / 1M output tokens |
| **OpenAI Whisper** | 사용량 기반 | $0.006 / 분 |

### 예상 월 비용 (100명 사용 기준)

- 면접 300회/월
- 평균 15분/면접
- 문서 업로드 300건/월

**예상 비용:**
- Vercel: **$0** (무료 플랜 충분)
- OpenAI: **약 $150-200**
  - GPT-4o: ~$100 (면접 질문 생성)
  - Whisper: ~$50 (음성 인식)

---

## 🔄 지속적 배포 (CI/CD)

### 자동 배포 설정

GitHub에 푸시하면 자동으로 Vercel에 배포됩니다:

```bash
# main 브랜치에 푸시 → Production 배포
git push origin main

# 다른 브랜치에 푸시 → Preview 배포
git push origin feature-branch
```

### Preview 배포

- 모든 Pull Request는 자동으로 Preview URL 생성
- 테스트 후 main에 merge하면 Production 배포

---

## 📊 모니터링

### Vercel Analytics

1. Vercel 대시보드 → **Analytics** 탭
2. 페이지 조회수, 성능 지표 확인

### Vercel Logs

1. Vercel 대시보드 → **Logs** 탭
2. 실시간 서버 로그 확인
3. 오류 추적

---

## 🎉 배포 완료!

축하합니다! 🎊 하나고 면접 AI 시뮬레이터가 성공적으로 배포되었습니다!

**다음 단계:**

1. ✅ 실제 학생들과 테스트
2. ✅ 피드백 수집 및 개선
3. ✅ 커스텀 도메인 연결 (선택)
4. ✅ 백업 시스템 구축

**유용한 링크:**

- 📚 [Vercel 문서](https://vercel.com/docs)
- 🗄️ [Vercel Postgres 문서](https://vercel.com/docs/storage/vercel-postgres)
- 📁 [Vercel Blob 문서](https://vercel.com/docs/storage/vercel-blob)
- 🤖 [OpenAI API 문서](https://platform.openai.com/docs)

**문제가 발생하면:**
- GitHub Issues에 문의
- Vercel Support에 연락
- 이 문서의 문제 해결 섹션 참고

---

**배포 날짜:** $(date)
**버전:** 1.0.0

