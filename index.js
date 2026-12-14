// 일기장 앱 진입점 (Express)
require('dotenv').config(); // 로컬에서만 .env 를 읽음 (.env 는 GitHub에 올리지 않음)

const express = require('express');
const diaryRouter = require('./routes/diaries');

const app = express();
const PORT = process.env.PORT || 3390;

// HTML form 데이터(application/x-www-form-urlencoded) 해석
app.use(express.urlencoded({ extended: false }));

// HTML form 은 GET/POST 만 보낼 수 있으므로
// 숨은 필드 _method 로 PUT / DELETE 요청으로 바꿔 줌
app.use((req, res, next) => {
  if (req.method === 'POST' && req.body && req.body._method) {
    const m = req.body._method.toUpperCase();
    if (m === 'PUT' || m === 'DELETE') req.method = m;
  }
  next();
});

app.get('/', (req, res) => res.redirect('/diaries'));
app.use('/diaries', diaryRouter);

// 404
app.use((req, res) => res.status(404).send('페이지를 찾을 수 없습니다.'));

// 에러 처리
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).send('서버 오류가 발생했습니다.');
});

// 로컬 실행: node index.js  /  Vercel: 아래 export 된 app 을 함수로 실행
if (require.main === module) {
  app.listen(PORT, () => console.log(`http://localhost:${PORT}`));
}

module.exports = app;
