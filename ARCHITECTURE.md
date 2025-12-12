# 아키텍처 문서

## 시스템 개요

하나고등학교 AI 면접 훈련 서비스는 생활기록부와 자기소개서를 분석하여 입학사정관처럼 15분간 압박·심층·꼬리질문을 진행하는 웹 애플리케이션입니다.

## 기술 스택

### Frontend
- **Next.js 14** (App Router)
- **React 18**
- **TypeScript**
- **Tailwind CSS** + shadcn/ui
- **Zustand** (상태 관리, 필요시)

### Backend
- **Next.js API Routes**
- **Prisma ORM**
- **PostgreSQL**

### AI & 음성
- **OpenAI GPT-4o** (질문 생성, 답변 분석, 피드백)
- **OpenAI Whisper** (음성 → 텍스트)
- **Web Audio API** (브라우저 음성 녹음)

### 인증
- **NextAuth.js v5**
- **bcryptjs** (비밀번호 해싱)

## 데이터 흐름

### 1. 문서 업로드 플로우

```
사용자 → DocumentUploader Component
  ↓
/api/upload (POST)
  ↓
파일 파싱 (pdf-parse, mammoth)
  ↓
Vercel Blob 저장 (선택)
  ↓
PostgreSQL Document 테이블
```

### 2. 면접 진행 플로우

```
사용자 → InterviewRoom Component
  ↓
/api/interview/start (POST)
  ↓
문서 가져오기 (Prisma)
  ↓
GPT-4o: 첫 질문 생성
  ↓
InterviewSession 생성 + transcript 초기화
  ↓
[15분 루프]
  사용자 답변 입력 (텍스트 또는 음성)
    ↓
  음성인 경우: /api/speech/transcribe (Whisper API)
    ↓
  /api/interview/answer (POST)
    ↓
  GPT-4o: 다음 질문 생성 (꼬리질문 로직)
    ↓
  transcript 업데이트
  ↓
15분 종료 또는 수동 종료
  ↓
/api/interview/end (POST)
  ↓
GPT-4o: 피드백 생성
  ↓
feedback + scores 저장
```

### 3. 피드백 생성 플로우

```
/api/interview/end (POST)
  ↓
전체 transcript 가져오기
  ↓
GPT-4o: 종합 분석 및 평가
  ↓
{
  scores: { 답변_논리성, 근거_충분성, 질문_이해도, 자기_성찰 },
  strengths: [...],
  improvements: [...],
  exampleAnswer: "..."
}
  ↓
마크다운 형식 피드백 생성
  ↓
PostgreSQL 저장
```

## 주요 컴포넌트

### 1. DocumentUploader (`/components/DocumentUploader.tsx`)

**역할:** 생활기록부와 자기소개서 업로드

**주요 기능:**
- 드래그앤드롭 파일 업로드
- PDF/DOCX/TXT 지원
- 파일 크기 제한 (10MB)
- 업로드된 문서 목록 표시
- 면접 시작 버튼

**Props:** 없음

**State:**
- `documents`: 업로드된 문서 목록
- `isUploading`: 업로드 중 상태
- `error`: 에러 메시지

### 2. InterviewRoom (`/components/InterviewRoom.tsx`)

**역할:** 면접 진행 및 실시간 대화

**주요 기능:**
- 15분 카운트다운 타이머
- 질문/답변 대화 이력 표시
- 텍스트/음성 하이브리드 입력
- 자동 스크롤
- 면접 종료 처리

**Props:**
- `documentIds: string[]`

**State:**
- `sessionId`: 면접 세션 ID
- `messages`: 대화 이력
- `currentAnswer`: 현재 입력 중인 답변
- `remainingTime`: 남은 시간 (초)
- `questionCount`: 질문 카운트

### 3. VoiceRecorder (`/components/VoiceRecorder.tsx`)

**역할:** 음성 녹음 및 텍스트 변환

**주요 기능:**
- MediaRecorder API로 음성 녹음
- 녹음 중 시각적 피드백
- Whisper API로 텍스트 변환
- 에러 핸들링

**Props:**
- `onTranscription: (text: string) => void`
- `disabled?: boolean`

**State:**
- `isRecording`: 녹음 중 상태
- `isTranscribing`: 변환 중 상태

### 4. FeedbackReport (`/components/FeedbackReport.tsx`)

**역할:** 면접 피드백 시각화

**주요 기능:**
- 평균 점수 표시
- 각 항목별 점수 Progress Bar
- 마크다운 피드백 렌더링
- 등급 Badge

**Props:**
- `feedback: string`
- `scores: { [key: string]: number }`

## API 라우트

### 인증

#### `POST /api/auth/register`
회원가입

**Request:**
```json
{
  "email": "student@example.com",
  "password": "password123",
  "name": "홍길동",
  "school": "하나고등학교"
}
```

**Response:**
```json
{
  "message": "회원가입이 완료되었습니다",
  "user": { "id": "...", "email": "...", "name": "..." }
}
```

#### `POST /api/auth/[...nextauth]`
NextAuth.js 핸들러 (로그인/로그아웃)

### 문서 관리

#### `POST /api/upload`
문서 업로드 및 파싱

**Request:** `FormData`
- `file`: File (PDF/DOCX/TXT)
- `documentType`: "생활기록부" | "자기소개서"

**Response:**
```json
{
  "success": true,
  "document": {
    "id": "...",
    "type": "생활기록부",
    "fileName": "record.pdf",
    "parsedText": "...",
    "uploadedAt": "2024-..."
  }
}
```

#### `GET /api/upload`
사용자의 문서 목록 조회

### 면접 세션

#### `POST /api/interview/start`
면접 시작 및 첫 질문 생성

**Request:**
```json
{
  "documentIds": ["doc-id-1", "doc-id-2"]
}
```

**Response:**
```json
{
  "sessionId": "session-id",
  "question": "첫 질문 내용",
  "questionType": "심층",
  "topic": "봉사활동"
}
```

#### `POST /api/interview/answer`
답변 제출 및 다음 질문 생성

**Request:**
```json
{
  "sessionId": "session-id",
  "answer": "답변 내용",
  "isVoice": false
}
```

**Response:**
```json
{
  "nextQuestion": "다음 질문",
  "questionType": "꼬리",
  "topic": "봉사활동",
  "remainingTime": 780,
  "finished": false
}
```

#### `POST /api/interview/end`
면접 종료 및 피드백 생성

**Request:**
```json
{
  "sessionId": "session-id"
}
```

**Response:**
```json
{
  "feedback": "## 점수\n...",
  "scores": {
    "답변_논리성": 8,
    "근거_충분성": 7,
    "질문_이해도": 9,
    "자기_성찰": 6
  }
}
```

### 음성 처리

#### `POST /api/speech/transcribe`
음성을 텍스트로 변환

**Request:** `FormData`
- `audio`: File (WebM)

**Response:**
```json
{
  "transcription": "변환된 텍스트"
}
```

## 데이터베이스 스키마

### User
사용자 계정 정보

| 필드 | 타입 | 설명 |
|------|------|------|
| id | UUID | 기본 키 |
| email | String | 이메일 (unique) |
| password | String | 해시된 비밀번호 |
| name | String | 이름 |
| school | String? | 학교 (기본값: "하나고등학교") |
| createdAt | DateTime | 생성 시간 |

### Document
업로드된 문서

| 필드 | 타입 | 설명 |
|------|------|------|
| id | UUID | 기본 키 |
| userId | UUID | 사용자 FK |
| type | String | "생활기록부" \| "자기소개서" |
| fileName | String | 원본 파일명 |
| fileUrl | String | 저장된 파일 URL |
| parsedText | Text | 파싱된 텍스트 |
| uploadedAt | DateTime | 업로드 시간 |

### InterviewSession
면접 세션

| 필드 | 타입 | 설명 |
|------|------|------|
| id | UUID | 기본 키 |
| userId | UUID | 사용자 FK |
| startedAt | DateTime | 시작 시간 |
| endedAt | DateTime? | 종료 시간 |
| duration | Int | 총 소요 시간 (초) |
| transcript | Json | 대화 이력 배열 |
| feedback | Text? | 최종 피드백 |
| scores | Json? | 평가 점수 객체 |

### transcript 구조

```json
[
  {
    "role": "system",
    "content": "문서 컨텍스트..."
  },
  {
    "role": "assistant",
    "content": "질문 내용",
    "type": "심층",
    "topic": "봉사활동",
    "timestamp": "2024-..."
  },
  {
    "role": "user",
    "content": "답변 내용",
    "isVoice": false,
    "timestamp": "2024-..."
  }
]
```

## AI 프롬프트 전략

### 1. 면접 시스템 프롬프트

```
당신은 하나고등학교 입학사정관입니다.
학생의 생활기록부와 자기소개서를 깊이 분석하여 15분간 압박, 심층, 꼬리질문을 진행하세요.

질문 전략:
1. 압박 질문: 모순점, 과장된 표현, 근거 부족한 주장 지적
2. 심층 질문: "왜?", "어떻게?", "그 경험에서 무엇을 배웠나요?"
3. 꼬리질문: 답변의 핵심 키워드를 잡고 2-3단계 더 깊게 파고들기

규칙:
- 한 번에 한 가지 질문만
- 질문은 간결하고 명확하게 (50자 이내)
- 학생의 답변 품질에 따라 난이도 조절
```

### 2. 피드백 시스템 프롬프트

```
당신은 하나고등학교 입학사정관입니다.
15분간 진행된 면접 대화를 분석하여 구체적이고 실행 가능한 피드백을 제공하세요.

평가 기준:
1. 답변의 논리적 일관성 (1-10점)
2. 구체적 사례와 근거 제시 능력 (1-10점)
3. 질문의 의도 파악 능력 (1-10점)
4. 자기 성찰의 깊이 (1-10점)
```

### 3. 응답 형식 (JSON)

면접 질문:
```json
{
  "question": "질문 내용",
  "type": "압박" | "심층" | "꼬리",
  "topic": "현재 다루는 주제"
}
```

피드백:
```json
{
  "scores": {
    "답변_논리성": 8,
    "근거_충분성": 7,
    "질문_이해도": 9,
    "자기_성찰": 6
  },
  "strengths": ["잘한 점 1", "잘한 점 2", "잘한 점 3"],
  "improvements": ["개선점 1", "개선점 2", "개선점 3"],
  "exampleAnswer": "모범 답변 예시"
}
```

## 성능 최적화

### 1. 데이터베이스

- 인덱스: `userId`, `startedAt` 컬럼
- Cascade 삭제: User 삭제 시 관련 Document, Session 자동 삭제
- Connection Pooling: Prisma 기본 제공

### 2. AI API

- Streaming 지원 (추후 구현 가능)
- 토큰 사용량 모니터링
- 에러 재시도 로직

### 3. 프론트엔드

- React.lazy() 코드 스플리팅
- 이미지 최적화 (Next.js Image)
- 자동 스크롤 최적화 (IntersectionObserver)

## 보안

### 1. 인증

- NextAuth.js 세션 기반 인증
- bcryptjs로 비밀번호 해싱 (salt rounds: 10)
- CSRF 보호 (NextAuth.js 기본 제공)

### 2. API 보호

- 모든 API 라우트에서 `auth()` 세션 확인
- 사용자별 데이터 격리 (userId 필터링)
- Rate limiting (추후 구현 권장)

### 3. 파일 업로드

- 파일 크기 제한 (10MB)
- MIME 타입 검증
- 파일명 sanitization

## 확장 가능성

### 1. 다중 학교 지원

- School 테이블 추가
- 프롬프트 템플릿화
- 학교별 설정 (면접 시간, 질문 스타일)

### 2. 집단 면접

- GroupSession 테이블 추가
- 멀티플레이어 실시간 통신 (WebSocket)

### 3. 다국어 지원

- i18n 설정
- 언어별 프롬프트
- Whisper 다국어 음성 인식

### 4. 분석 대시보드

- 학생별 진행도 추적
- 평균 점수 통계
- 자주 나오는 약점 분석

## 모니터링 및 로깅

### 개발 환경

- Prisma 쿼리 로그
- OpenAI API 요청/응답 로그
- 콘솔 에러 로그

### 프로덕션 환경 (추천)

- **Sentry**: 에러 트래킹
- **Vercel Analytics**: 성능 모니터링
- **LogFlare**: 로그 집계
- **OpenAI Usage Dashboard**: API 사용량 모니터링

## 라이선스

MIT

