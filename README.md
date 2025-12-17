# 하나고 AI 면접 훈련 시뮬레이터

생활기록부와 자기소개서를 기반으로 실제 하나고 면접처럼 압박, 심층, 꼬리질문을 진행하는 AI 면접 훈련 서비스입니다.
유튜브 "정고은입니다"의 https://www.youtube.com/watch?v=Z-Sb6-y4EwY 의 내용을 기반으로 만들었습니다. 
매해 면접은 달라지기 때문에 사용할때 가장 최근 면접 기출내용을 기반으로 면접이 진행되게 수정하시면 좋을 것 같습니다. ^^7
<img width="2310" height="3966" alt="image" src="https://github.com/user-attachments/assets/f1a3755e-2ae1-479e-b315-ea39f4066c35" />

## 🎯 주요 기능

### Phase 1: 다단계 꼬리질문 시스템
- ✅ **3-4단계 꼬리질문 폭발**: 한 답변에서 깊이 파고드는 실전 면접 재현
- ✅ **6가지 질문 유형**: 압박, 심층, 꼬리, 자발성추궁, 근거요구, 개념확장
- ✅ **실시간 답변 분석**: AI가 답변의 약점을 즉시 포착하여 다음 질문 생성
- ✅ **전략 기반 면접**: 모드(gentle/normal/aggressive), 스타일(1번방/2번방), 초점(자소서/생기부) 설정

### Phase 2: 문서 고급 분석
- ✅ **질문 시드 자동 추출**: 선생님 코멘트, 독서, 활동 내역에서 질문 포인트 발견
- ✅ **자발성 의심 포인트 탐지**: "스스로", "주도적으로" 등의 표현 분석
- ✅ **호기심 트리거 발견**: 면접관의 호기심을 자극하는 독특한 경험 파악
- ✅ **근거 부족 주장 찾기**: 통계, 자료 출처가 없는 주장 자동 식별

### Phase 3: 두괄식 답변 코칭
- ✅ **실시간 구조 분석**: 결론-근거-예시 구조 실시간 피드백
- ✅ **구체성 점수**: 숫자, 고유명사 사용 빈도 측정
- ✅ **즉각적인 개선 제안**: "결론을 먼저 말하세요", "구체적인 숫자 추가" 등
- ✅ **코칭 켜기/끄기**: 사용자가 선택 가능

### Phase 4-6: UI/피드백/DB 고도화
- ✅ **면접 모드 선택 화면**: 5가지 시나리오 (1번방, 2번방, 균형, 연습, 자소서집중)
- ✅ **질문 깊이 표시**: 꼬리질문 단계를 실시간으로 표시
- ✅ **질문 타입별 색상**: 압박(빨강), 심층(파랑), 근거요구(보라), 개념확장(핑크)
- ✅ **고급 피드백 시스템**: 10가지 평가 항목, 질문별 상세 분석, 패턴 분석
- ✅ **확장된 DB 스키마**: 면접 모드, 전략, 답변 품질, 구조 점수 저장

### Phase 7: 추가 기능
- ✅ **AI 코치 힌트**: 질문 유형에 따른 실시간 답변 전략 제시
- ✅ **면접 리플레이**: 단계별 재생, 답변 분석 포함, 전체 대화 목록
- ✅ **시나리오 라이브러리**: 작년 기출 패턴 재현 (1번방/2번방 스타일)
- ✅ **다음 면접 전략**: 집중 연습 주제, 회피 패턴, 구체적 개선 방법 제시

## 🚀 빠른 시작

### 로컬 개발 환경

#### 1. 환경 설정

```bash
# 의존성 설치
npm install

# 환경 변수 설정
cp env.example .env.local
```

`.env.local` 파일에 OpenAI API 키를 설정하세요:

```env
# OpenAI API 키 (필수)
OPENAI_API_KEY=sk-your-actual-openai-api-key-here

# 데이터베이스 (로컬: SQLite)
DATABASE_URL="file:./dev.db"
```

#### 2. 데이터베이스 설정

```bash
# Prisma 클라이언트 생성 및 DB 초기화
npx prisma generate
npx prisma db push
```

#### 3. 개발 서버 실행

```bash
npm run dev
```

브라우저에서 http://localhost:3000 접속

---

### 🌐 Vercel 배포

완전한 배포 가이드는 **[DEPLOYMENT.md](./DEPLOYMENT.md)** 참고

#### 빠른 배포 단계

1. **GitHub 저장소 생성 및 푸시**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git push origin main
   ```

2. **Vercel 프로젝트 생성**
   - [Vercel 대시보드](https://vercel.com)에서 GitHub 연결
   - 저장소 선택 후 Import

3. **Vercel Storage 추가**
   - **Postgres**: 데이터베이스 (무료 256MB)
   - **Blob**: 파일 저장소 (무료 1GB)

4. **환경 변수 설정**
   - `OPENAI_API_KEY`: OpenAI API 키
   - `DATABASE_URL`: Vercel Postgres에서 자동 생성
   - `BLOB_READ_WRITE_TOKEN`: Vercel Blob에서 자동 생성
   - `NEXTAUTH_SECRET`: `openssl rand -base64 32`
   - `NEXTAUTH_URL`: 배포 URL (예: https://your-app.vercel.app)

5. **배포!** 🎉
   - GitHub에 푸시하면 자동 배포됨

**예상 비용**: Vercel 무료 플랜 + OpenAI API (사용량 기반)

## 📖 사용 방법

### 1단계: 문서 업로드
- 홈 화면에서 "면접 시작하기" 클릭
- 생활기록부 (PDF/DOCX) 업로드
- 자기소개서 (PDF/DOCX/TXT) 업로드
- AI가 자동으로 문서 분석 (질문 시드, 호기심 트리거 추출)

### 2단계: 면접 모드 선택
- **1번방 스타일**: 20개 질문, 자소서+생기부 랜덤, 꼬리질문 폭발
- **2번방 스타일**: 생기부 집중, 깊은 꼬리질문, 독서 심화
- **균형 모드**: 자소서 50% + 생기부 50%, 적절한 압박
- **연습 모드**: 편안한 분위기, 두괄식 연습 집중
- **자소서 집중**: 자발성, 동기 집중 질문

### 3단계: 면접 진행 (15분)
- 질문 읽기 → 답변 입력 (텍스트 또는 음성)
- **AI 코치 힌트** 확인 (질문 유형별 전략)
- **실시간 코칭** 활용 (구조, 구체성 점수)
- 꼬리질문 깊이 확인 (1-4단계)
- 15분 타이머 체크

### 4단계: 피드백 확인
- **기본 평가**: 답변 논리성, 근거 충분성, 질문 이해도, 자기 성찰
- **고급 평가**: 꼬리질문대응력, 두괄식활용도, 구체성평균, 자발성입증, 근거제시능력
- **질문별 상세 분석**: 각 질문에 대한 점수, 평가, 개선 답변 예시
- **패턴 분석**: 약점 패턴, 강점 패턴
- **다음 면접 전략**: 집중 연습 주제, 회피 패턴, 개선 방법

### 5단계: 리플레이 및 복습
- 면접 이력에서 "리플레이" 클릭
- 단계별 재생 (Play/Pause)
- 각 답변의 분석 확인
- 전체 대화 목록에서 특정 질문 바로가기

## 🎓 면접 질문 전략 (하나고 실제 기출)

### 자발성 추궁
- "그거 자발적으로 한 거 맞아?"
- "선생님이 시킨 거 아니야?"
- "다른 친구들도 다 한 거 아니야?"

### 객관적 근거 요구
- "통계 자료 아는 거 있어?"
- "객관적이지 않은데 왜 조사 안 했니?"
- "그 책 언제 나온 거야?"
- "몇 페이지짜리야?"

### 개념 확장
- "시민 불복종과 저항권의 차이는?"
- "민주주의 위협 vs 과두정치, 뭐가 나아?"

### 극단적 상황 적용
- "그럼 [극단 상황]에서도 네 주장이 맞아?"
- "더운 나라 사람들은 항상 폭력적이니?"

## 🛠 기술 스택

- **Frontend**: Next.js 14 (App Router), TypeScript, Tailwind CSS, shadcn/ui
- **Backend**: Next.js API Routes (Edge Runtime)
- **Database**: SQLite + Prisma ORM
- **AI**: OpenAI GPT-4o, Whisper API
- **인증**: 제거됨 (개인 사용을 위한 게스트 자동 생성)

## 📊 데이터베이스 스키마

### User
- 게스트 유저 자동 생성 (`guest@local.user`)

### Document
- 문서 타입, 파일 정보
- **분석 결과**: 질문 시드, 호기심 트리거, 선생님 코멘트, 독서, 활동

### InterviewSession
- 면접 모드, 스타일, 초점
- **전략**: 공격 패턴, 최대 깊이
- **대화 이력**: 질문-답변 쌍, 타입, 깊이
- **답변 품질**: 구조, 구체성, 논리성 점수
- **피드백**: 기본 평가 + 고급 평가

## 🔧 주요 기능 파일 구조

```
lib/
├── types/
│   ├── interview.ts      # 면접 관련 타입 (QuestionContext, InterviewStrategy, AdvancedFeedback)
│   └── document.ts        # 문서 분석 타입 (ParsedDocument, QuestionSeed)
├── ai/
│   ├── advanced-prompts.ts    # 하나고 면접 시스템 프롬프트
│   ├── answer-analyzer.ts     # 답변 분석 엔진
│   ├── followup-engine.ts     # 꼬리질문 생성 엔진
│   ├── structure-analyzer.ts  # 두괄식 구조 분석
│   └── advanced-feedback.ts   # 고급 피드백 생성
├── parsers/
│   └── advanced-analyzer.ts   # 문서 고급 분석
└── scenarios/
    └── hana-scenarios.ts      # 면접 시나리오 라이브러리

components/
├── InterviewRoom.tsx     # 면접실 (타이머, 질문, 답변)
├── AnswerCoach.tsx       # 실시간 코칭
├── AICoach.tsx           # AI 힌트
└── VoiceRecorder.tsx     # 음성 답변

app/
├── interview/page.tsx    # 모드 선택 + 면접
├── feedback/page.tsx     # 고급 피드백
├── replay/[id]/page.tsx  # 리플레이
└── api/
    └── interview/
        ├── start/        # 면접 시작 (전략 설정)
        ├── answer/       # 답변 처리 (분석 + 꼬리질문)
        ├── end/          # 면접 종료 (고급 피드백)
        └── session/[id]/ # 세션 조회 (리플레이용)
```

## 🎯 핵심 알고리즘

### 1. 꼬리질문 결정 로직

```typescript
// 답변 분석 → 약점 발견 → 꼬리질문 필요성 판단
const analysis = await analyzeAnswer(question, answer, context);

if (
  analysis.shouldFollowUp &&        // 약점 발견
  currentDepth < maxDepthPerTopic && // 최대 깊이 미만
  remainingTime > 120                 // 2분 이상 남음
) {
  // 꼬리질문 생성 (depth + 1)
  const followUp = await generateFollowUpQuestion(context, strategy);
} else {
  // 새로운 주제로 전환 (depth = 0)
  const newQuestion = await generateNewQuestion(documents, previousTopics, strategy);
}
```

### 2. 두괄식 구조 분석

```typescript
// 실시간 구조 분석
export function analyzeAnswerStructure(answer: string): AnswerStructure {
  const has결론first = /^저는|^제 생각에는|라고 생각합니다/.test(firstSentence);
  const has근거 = /(왜냐하면|이유는|때문에)/.test(answer);
  const 구체성점수 = (숫자개수 * 2.5 + 고유명사개수 * 1.5);
  
  return {
    score: { 구조, 구체성, 논리성 },
    suggestions: ['결론을 먼저 말하세요', '구체적인 숫자 추가', ...]
  };
}
```

### 3. 고급 피드백 생성

```typescript
// 전체 대화 + 답변 품질 데이터 → GPT-4o → 10가지 평가 + 질문별 분석
const feedback = await generateAdvancedFeedback(transcript, answerQuality);
// → 기본점수 (4개) + 고급평가 (5개) + 질문별분석 (N개) + 패턴 + 전략
```

## 🐛 문제 해결

### OpenAI API 오류
- `.env.local` 파일에 `OPENAI_API_KEY`가 올바르게 설정되었는지 확인
- API 키는 `sk-`로 시작해야 함
- 서버를 재시작: `npm run dev`

### 데이터베이스 오류
```bash
# DB 리셋
npx prisma db push --force-reset
npx prisma generate
```

### 문서 업로드 오류
- 파일 크기: 10MB 이하
- 지원 형식: PDF, DOCX, TXT
- 한글 파일명 지원

## 📝 개발 히스토리

- **Phase 0**: 인증 시스템 제거, DB 초기화
- **Phase 1**: 다단계 꼬리질문 시스템 (3-4단계)
- **Phase 2**: 문서 고급 분석 (질문 시드, 호기심 트리거)
- **Phase 3**: 두괄식 답변 코칭 (실시간)
- **Phase 4**: UI 개선 (모드 선택, 깊이 표시)
- **Phase 5**: 고급 피드백 (10가지 평가)
- **Phase 6**: DB 확장 (전략, 답변 품질)
- **Phase 7**: 추가 기능 (AI 코치, 리플레이, 시나리오)

## 📄 라이선스

MIT License - 개인 사용 목적으로 제작되었습니다.

## 🙏 감사의 말

하나고등학교 면접 준비를 위해 제작되었습니다. 실제 면접 경험과 최대한 가깝게 재현하려 노력했습니다.

**주의**: 이 시뮬레이터는 훈련 도구입니다. 실제 면접에서는 더 많은 변수가 있을 수 있습니다.

---

## 👨‍💻 개발자 정보

**개발자**: 김규민  
**이메일**: gimgyumingim88@gmail.com  

---

**개발 완료**: 2025년 12월
