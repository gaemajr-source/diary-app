// DB 연결 (PostgreSQL)
// 접속 주소는 코드에 쓰지 않고 환경변수 DATABASE_URL 에서만 읽는다.
//   - 로컬: .env 파일 (gitignore 처리)
//   - Vercel: 프로젝트 Settings > Environment Variables
const { Pool } = require('pg');

const connectionString = process.env.DATABASE_URL || process.env.POSTGRES_URL;
if (!connectionString) {
  console.warn('DATABASE_URL 환경변수가 없습니다.');
}

const pool = new Pool({
  connectionString,
  ssl: { rejectUnauthorized: false },
  max: 3,
});

// 테이블이 없으면 처음 한 번 만든다.
let ready;
function init() {
  if (!ready) {
    ready = pool.query(`
      CREATE TABLE IF NOT EXISTS diaries (
        id         SERIAL PRIMARY KEY,
        title      VARCHAR(100) NOT NULL,
        content    TEXT NOT NULL,
        mood       VARCHAR(10),
        created_at TIMESTAMPTZ DEFAULT NOW(),
        updated_at TIMESTAMPTZ DEFAULT NOW()
      )
    `).catch((e) => { ready = null; throw e; });
  }
  return ready;
}

async function query(text, params) {
  await init();
  return pool.query(text, params);
}

module.exports = { query };
