// DB 연결 (MongoDB + mongoose)
// 접속 주소는 코드에 쓰지 않고 환경변수 MONGODB_URI 에서만 읽는다.
//   - 로컬: .env 파일 (gitignore 처리)
//   - Vercel: 프로젝트 Settings > Environment Variables
const mongoose = require('mongoose');

let conn = null; // 서버리스(Vercel)에서 연결을 재사용하기 위해 저장

async function connect() {
  if (conn) return conn;
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error('MONGODB_URI 환경변수가 없습니다.');
  conn = mongoose.connect(uri, { dbName: 'diary' }).catch((e) => {
    conn = null;
    throw e;
  });
  return conn;
}

// 일기 스키마: 제목, 내용, 기분 + 작성/수정 시간 자동 기록
const diarySchema = new mongoose.Schema(
  {
    title: { type: String, required: true, maxlength: 100 },
    content: { type: String, required: true },
    mood: { type: String, default: '😊' },
  },
  { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } }
);

const Diary = mongoose.models.Diary || mongoose.model('Diary', diarySchema);

module.exports = { connect, Diary, mongoose };