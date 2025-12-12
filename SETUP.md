# 설치 및 실행 가이드

## 1. 사전 요구사항

- Node.js 18.17 이상
- PostgreSQL 14 이상
- OpenAI API 키

## 2. 설치 단계

### 2.1 저장소 설정

프로젝트 디렉토리로 이동합니다:

```bash
cd /Users/kone/Documents/kone/km_intviewAI
```

### 2.2 의존성 설치

```bash
npm install
```

### 2.3 PostgreSQL 데이터베이스 생성

PostgreSQL에 접속하여 데이터베이스를 생성합니다:

```sql
CREATE DATABASE interview_ai;
CREATE USER interview_user WITH PASSWORD 'your_password';
GRANT ALL PRIVILEGES ON DATABASE interview_ai TO interview_user;
```

### 2.4 환경 변수 설정

`.env.local` 파일을 수정하여 실제 값을 입력합니다:

```bash
# Database - PostgreSQL 연결 정보
DATABASE_URL="postgresql://interview_user:your_password@localhost:5432/interview_ai?schema=public"

# OpenAI - API 키 발급: https://platform.openai.com/api-keys
OPENAI_API_KEY="sk-proj-your-actual-api-key-here"

# NextAuth - 비밀 키 생성
NEXTAUTH_SECRET="$(openssl rand -base64 32)"
NEXTAUTH_URL="http://localhost:3000"

# App
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

**OpenAI API 키 발급 방법:**
1. https://platform.openai.com 에 로그인
2. API Keys 메뉴로 이동
3. "Create new secret key" 클릭
4. 생성된 키를 복사하여 `OPENAI_API_KEY`에 입력

**NextAuth Secret 생성:**

```bash
openssl rand -base64 32
```

위 명령어 결과를 `NEXTAUTH_SECRET`에 입력합니다.

### 2.5 데이터베이스 마이그레이션

Prisma를 사용하여 데이터베이스 스키마를 생성합니다:

```bash
npx prisma migrate dev --name init
npx prisma generate
```

## 3. 개발 서버 실행

```bash
npm run dev
```

브라우저에서 http://localhost:3000 을 열어 확인합니다.

## 4. 프로덕션 빌드

```bash
npm run build
npm run start
```

## 5. 주요 기능 테스트

### 5.1 회원가입 및 로그인

1. http://localhost:3000/register 접속
2. 이메일, 비밀번호, 이름 입력하여 가입
3. http://localhost:3000/login 에서 로그인

### 5.2 문서 업로드

1. 로그인 후 "면접 시작하기" 클릭
2. 생활기록부 또는 자기소개서 PDF/DOCX 파일 업로드
3. "면접 시작하기" 버튼 클릭

### 5.3 AI 면접 진행

1. AI가 생성한 질문에 텍스트로 답변하거나
2. 마이크 버튼을 눌러 음성으로 답변
3. 15분 동안 압박·심층·꼬리질문 진행

### 5.4 피드백 확인

1. 면접 종료 후 자동으로 피드백 페이지 이동
2. 점수 및 상세 피드백 확인
3. "면접 이력 보기"에서 과거 기록 확인

## 6. 문제 해결

### 데이터베이스 연결 오류

```
Error: P1001: Can't reach database server
```

**해결 방법:**
- PostgreSQL이 실행 중인지 확인: `pg_ctl status`
- DATABASE_URL이 올바른지 확인
- 방화벽 설정 확인

### OpenAI API 오류

```
Error: 401 Unauthorized
```

**해결 방법:**
- API 키가 올바른지 확인
- OpenAI 계정에 크레딧이 있는지 확인
- https://platform.openai.com/usage 에서 사용량 확인

### Whisper API 음성 변환 오류

**해결 방법:**
- 브라우저 마이크 권한 허용 확인
- HTTPS 환경에서는 자동 작동, HTTP에서는 localhost만 지원
- 음성 파일이 너무 길면 실패 가능 (최대 25MB)

### Prisma 마이그레이션 오류

```bash
# 마이그레이션 초기화
npx prisma migrate reset

# 새로 마이그레이션
npx prisma migrate dev
```

## 7. 개발 팁

### Prisma Studio로 데이터베이스 확인

```bash
npx prisma studio
```

브라우저에서 http://localhost:5555 로 데이터베이스 GUI 접근

### 로그 확인

개발 중에는 콘솔에서 상세한 로그를 확인할 수 있습니다:

- OpenAI API 호출 로그
- Prisma 쿼리 로그
- 면접 세션 상태 로그

## 8. 배포 (Vercel)

### 8.1 Vercel 프로젝트 생성

```bash
npm install -g vercel
vercel login
vercel
```

### 8.2 환경 변수 설정

Vercel 대시보드에서 다음 환경 변수를 설정합니다:

- `DATABASE_URL`
- `OPENAI_API_KEY`
- `NEXTAUTH_SECRET`
- `NEXTAUTH_URL` (프로덕션 URL로 변경)
- `NEXT_PUBLIC_APP_URL` (프로덕션 URL로 변경)

### 8.3 PostgreSQL 프로덕션 데이터베이스

무료 PostgreSQL 호스팅 옵션:
- **Neon**: https://neon.tech (추천)
- **Supabase**: https://supabase.com
- **Railway**: https://railway.app

## 9. 비용 예상 (OpenAI API)

- **GPT-4o**: $5/1M input tokens, $15/1M output tokens
- **Whisper**: $0.006/분

**예상 비용 (1회 면접):**
- 문서 분석 + 질문 생성: 약 10,000 tokens (~$0.10)
- 15분 면접 (12-15개 질문): 약 30,000 tokens (~$0.30)
- 피드백 생성: 약 5,000 tokens (~$0.05)
- 음성 변환 (5분): ~$0.03

**총 예상 비용: 1회 면접당 약 $0.50**

## 10. 보안 고려사항

- `.env.local` 파일은 절대 Git에 커밋하지 마세요
- API 키는 환경 변수로만 관리
- 프로덕션에서는 HTTPS 필수
- Rate limiting 설정 (추후 Vercel Edge Config 활용)

## 지원

문제가 발생하면 다음을 확인하세요:
1. 모든 환경 변수가 올바르게 설정되었는지
2. PostgreSQL이 실행 중인지
3. OpenAI API 키가 유효하고 크레딧이 있는지
4. Node.js 버전이 18.17 이상인지

