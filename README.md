# 📔 나의 일기장 (Express + PostgreSQL + Vercel)

기말고사 과제 — 김현서 (202610390)

일기 **목록 보기 / 쓰기 / 수정하기 / 삭제하기** (CRUD) 웹앱

## 프로젝트 구조

```
diary-app/
├── index.js            # 진입점: Express 앱 생성, 미들웨어, 라우터 연결
├── routes/diaries.js   # /diaries 라우터: CRUD 처리 (Controller)
├── db/index.js         # PostgreSQL 연결(Pool) + 테이블 생성 (Model)
├── views/index.js      # HTML 화면 생성 함수 (View)
├── vercel.json         # Vercel 배포 설정 (모든 요청 → index.js)
├── package.json        # 의존성: express, pg, dotenv
├── .env.example        # 환경변수 예시 (실제 값 없음)
└── .gitignore          # .env, node_modules 제외
```

## 라우트 (CRUD)

| 기능 | 메서드 | 주소 | SQL |
|---|---|---|---|
| 목록 (Read) | GET | /diaries | SELECT … ORDER BY created_at DESC |
| 쓰기 화면 | GET | /diaries/new | - |
| 쓰기 (Create) | POST | /diaries | INSERT |
| 상세 (Read) | GET | /diaries/:id | SELECT … WHERE id=$1 |
| 수정 화면 | GET | /diaries/:id/edit | SELECT |
| 수정 (Update) | PUT | /diaries/:id | UPDATE … WHERE id=$4 |
| 삭제 (Delete) | DELETE | /diaries/:id | DELETE … WHERE id=$1 |

HTML form은 GET/POST만 보낼 수 있어서, 숨은 필드 `_method=PUT/DELETE`를 넣고 `index.js` 미들웨어가 요청 메서드를 바꿔 줍니다.

## 보안

- DB 주소는 코드에 없고 `process.env.DATABASE_URL`로만 읽습니다.
- 로컬은 `.env`(gitignore), Vercel은 Environment Variables에 저장합니다.
- SQL은 `$1, $2` 매개변수 바인딩으로 SQL Injection 방지, 출력은 HTML 이스케이프로 XSS 방지.

## 로컬 실행

```bash
npm install
cp .env.example .env   # DATABASE_URL 입력
npm start              # http://localhost:3390
```
