# 🚀 실행 가이드

## 중요! 500 오류 해결 방법

현재 500 오류가 발생하는 이유는 **OpenAI API 키**가 테스트 키(`sk-test`)로 설정되어 있기 때문입니다.

---

## ✅ 올바른 실행 방법

### 1단계: OpenAI API 키 발급

1. https://platform.openai.com 접속
2. 로그인 (없으면 가입)
3. 왼쪽 메뉴에서 **"API keys"** 클릭
4. **"Create new secret key"** 클릭
5. 이름 입력 (예: "하나고 면접")
6. **생성된 키 복사** (⚠️ 한 번만 표시됨!)

키 형식: `sk-proj-xxxxxxxxxxxxxxxxx` 또는 `sk-xxxxxxxxx`

---

### 2단계: 서버 중지

현재 실행 중인 서버를 중지하세요:

- 터미널에서 **Ctrl+C** 누르기

---

### 3단계: 환경 변수 설정 및 서버 재시작

**터미널에서 다음 명령어를 한 줄씩 실행:**

```bash
cd /Users/kone/Documents/kone/km_intviewAI

export DATABASE_URL="file:./dev.db"
export NEXTAUTH_SECRET="hana-interview-ai-secret-key"
export NEXTAUTH_URL="http://localhost:3000"
export OPENAI_API_KEY="sk-proj-여기에-실제-API-키-붙여넣기"

npm run dev
```

⚠️ **주의**: `sk-proj-여기에-실제-API-키-붙여넣기` 부분을 실제 발급받은 키로 변경하세요!

---

### 4단계: 브라우저에서 테스트

1. **http://localhost:3000** 접속
2. **"면접 시작하기"** 클릭
3. 생활기록부 또는 자기소개서 업로드
4. **"면접 시작하기"** 버튼 클릭

---

## 🔍 오류 진단

서버를 재시작하면 터미널에서 다음과 같은 로그를 볼 수 있습니다:

### 정상 작동 시:
```
[OpenAI] API 키 확인: 설정됨 (sk-proj-Ab...)
[업로드] API 호출됨
[업로드] 게스트 유저: xxx-xxx-xxx
[면접 시작] API 호출됨
[면접 시작] OpenAI API 호출 중...
[면접 시작] OpenAI 응답 받음
```

### 오류 발생 시:
```
[OpenAI] API 키 확인: 설정 안됨
또는
OPENAI_API_KEY가 테스트 키입니다
```

---

## 💡 빠른 해결 방법

### 방법 1: .env 파일 사용 (권장)

프로젝트 루트에 `.env` 파일을 만드세요:

```bash
cd /Users/kone/Documents/kone/km_intviewAI

cat > .env << 'EOF'
DATABASE_URL="file:./dev.db"
OPENAI_API_KEY="sk-proj-실제-API-키"
NEXTAUTH_SECRET="hana-interview-ai-secret-key"
NEXTAUTH_URL="http://localhost:3000"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
EOF
```

그런 다음 `.env` 파일을 열어 API 키를 실제 값으로 변경:

```bash
nano .env
# 또는
code .env
# 또는
open -a TextEdit .env
```

저장 후:

```bash
npm run dev
```

---

## ✅ 성공 확인

다음과 같이 나오면 성공입니다:

```
✓ Ready in 2.3s
○ Local:        http://localhost:3000

[OpenAI] API 키 확인: 설정됨 (sk-proj-Ab...)
```

브라우저에서 문서를 업로드하고 면접을 시작했을 때 **500 오류가 나지 않고** AI가 질문을 하면 완벽하게 작동하는 것입니다!

---

## 📊 예상 비용

- **GPT-4o**: 1회 면접당 약 $0.30-0.50
- **Whisper**: 음성 사용 시 분당 $0.006

OpenAI 크레딧이 충분한지 확인하세요: https://platform.openai.com/settings/organization/billing

---

## 🎯 인증 제거 완료!

- ✅ 회원가입 불필요
- ✅ 로그인 불필요
- ✅ 바로 문서 업로드 가능
- ✅ 바로 면접 시작 가능
- ✅ 게스트 유저 자동 생성

개인 사용에 최적화되었습니다!

