# 빠른 시작 가이드

## 1. 환경 변수 설정 (필수!)

터미널에서 다음 명령어를 실행하여 환경 변수를 설정하세요:

```bash
cd /Users/kone/Documents/kone/km_intviewAI

# 환경 변수 설정
export DATABASE_URL="file:./dev.db"
export NEXTAUTH_SECRET="hana-interview-ai-secret-key"
export NEXTAUTH_URL="http://localhost:3000"
export OPENAI_API_KEY="sk-your-actual-api-key"  # 실제 OpenAI API 키 입력!
```

## 2. 데이터베이스 생성

```bash
npx prisma db push
```

## 3. 개발 서버 실행

```bash
npm run dev
```

## 4. 브라우저에서 열기

http://localhost:3000 접속

## 5. 테스트 순서

1. **회원가입**: http://localhost:3000/register
2. **로그인**: http://localhost:3000/login
3. **문서 업로드**: http://localhost:3000/upload
4. **면접 시작**: 문서 업로드 후 "면접 시작하기" 클릭
5. **피드백 확인**: 면접 종료 후 자동으로 피드백 페이지로 이동

## OpenAI API 키 발급

1. https://platform.openai.com 접속
2. 로그인 후 API Keys 메뉴 이동
3. "Create new secret key" 클릭
4. 생성된 키를 `OPENAI_API_KEY` 환경 변수에 설정

## 주의사항

- OpenAI API 키가 없으면 면접 기능이 작동하지 않습니다
- API 사용량에 따라 비용이 발생할 수 있습니다 (약 $0.50/회 면접)
- 개발 모드에서는 SQLite를 사용합니다 (별도 설치 불필요)

## 문제 해결

### "OPENAI_API_KEY is not set" 오류
→ 환경 변수가 설정되지 않았습니다. 위 1번 단계를 다시 확인하세요.

### 데이터베이스 오류
```bash
rm -f prisma/dev.db
npx prisma db push
```

### 포트 충돌
```bash
# 3000 포트 사용 중인 프로세스 확인
lsof -i :3000
# 프로세스 종료 후 다시 실행
```

