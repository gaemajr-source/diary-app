// 화면(HTML) 만들기 — 서버에서 HTML 문자열을 만들어 응답한다.

// 사용자가 쓴 글을 그대로 넣으면 <script> 등이 실행될 수 있으므로 이스케이프
function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function fmt(d) {
  return new Date(d).toLocaleString('ko-KR', { timeZone: 'Asia/Seoul' });
}

function layout(title, body) {
  return `<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)} | 나의 일기장</title>
<style>
  * { box-sizing: border-box; }
  body { margin: 0; font-family: -apple-system, 'Apple SD Gothic Neo', 'Malgun Gothic', sans-serif;
         background: #f6f3ee; color: #2b2b2b; }
  header { background: #fff; border-bottom: 1px solid #e5ded3; }
  header .in, main { max-width: 720px; margin: 0 auto; padding: 16px 20px; }
  header a { text-decoration: none; color: inherit; font-weight: 700; font-size: 20px; }
  .btn { display: inline-block; padding: 8px 14px; border-radius: 8px; border: 1px solid #c9bfae;
         background: #fff; color: #2b2b2b; text-decoration: none; font-size: 14px; cursor: pointer; }
  .btn.primary { background: #5b4a3a; border-color: #5b4a3a; color: #fff; }
  .btn.danger { border-color: #c0392b; color: #c0392b; }
  .top { display: flex; justify-content: space-between; align-items: center; margin: 8px 0 16px; }
  ul.list { list-style: none; padding: 0; margin: 0; }
  ul.list li a { display: flex; gap: 12px; align-items: center; background: #fff; padding: 14px 16px;
                 border-radius: 10px; margin-bottom: 10px; text-decoration: none; color: inherit;
                 border: 1px solid #ece5da; }
  ul.list li a:hover { border-color: #5b4a3a; }
  .mood { font-size: 24px; }
  .date { color: #8a8073; font-size: 13px; }
  .card { background: #fff; padding: 20px; border-radius: 10px; border: 1px solid #ece5da; }
  .content { white-space: pre-wrap; line-height: 1.7; margin: 16px 0; }
  label { display: block; font-weight: 600; margin: 14px 0 6px; }
  input[type=text], textarea { width: 100%; padding: 10px; border: 1px solid #c9bfae; border-radius: 8px;
                               font: inherit; background: #fff; }
  textarea { min-height: 220px; resize: vertical; }
  .moods label { display: inline-block; font-weight: normal; margin-right: 10px; font-size: 22px; }
  .actions { display: flex; gap: 8px; margin-top: 18px; }
  .error { background: #fdecea; color: #c0392b; padding: 10px 12px; border-radius: 8px; }
  .empty { text-align: center; color: #8a8073; padding: 40px 0; }
  form.inline { display: inline; }
</style>
</head>
<body>
<header><div class="in"><a href="/diaries">📔 나의 일기장</a></div></header>
<main>${body}</main>
</body>
</html>`;
}

// 목록
function list(rows) {
  const items = rows.length
    ? `<ul class="list">${rows.map((d) => `
        <li><a href="/diaries/${d.id}">
          <span class="mood">${esc(d.mood)}</span>
          <span><strong>${esc(d.title)}</strong><br><span class="date">${fmt(d.created_at)}</span></span>
        </a></li>`).join('')}</ul>`
    : '<p class="empty">아직 쓴 일기가 없어요. 첫 일기를 써 보세요!</p>';
  return layout('일기 목록', `
    <div class="top"><h2>일기 목록 (${rows.length})</h2>
      <a class="btn primary" href="/diaries/new">✏️ 일기 쓰기</a></div>
    ${items}`);
}

// 상세
function detail(d) {
  const edited = new Date(d.updated_at) - new Date(d.created_at) > 1000
    ? ` · 수정 ${fmt(d.updated_at)}` : '';
  return layout(d.title, `
    <div class="card">
      <h2>${esc(d.mood)} ${esc(d.title)}</h2>
      <div class="date">작성 ${fmt(d.created_at)}${edited}</div>
      <div class="content">${esc(d.content)}</div>
      <div class="actions">
        <a class="btn" href="/diaries">목록</a>
        <a class="btn" href="/diaries/${d.id}/edit">수정하기</a>
        <form class="inline" method="POST" action="/diaries/${d.id}"
              onsubmit="return confirm('이 일기를 삭제할까요?');">
          <input type="hidden" name="_method" value="DELETE">
          <button class="btn danger" type="submit">삭제하기</button>
        </form>
      </div>
    </div>`);
}

// 쓰기 / 수정 공용 폼
function form({ moods, diary = {}, error }) {
  const isEdit = Boolean(diary.id);
  const current = diary.mood || moods[0];
  return layout(isEdit ? '일기 수정' : '일기 쓰기', `
    <h2>${isEdit ? '일기 수정하기' : '새 일기 쓰기'}</h2>
    ${error ? `<p class="error">${esc(error)}</p>` : ''}
    <form class="card" method="POST" action="${isEdit ? `/diaries/${diary.id}` : '/diaries'}">
      ${isEdit ? '<input type="hidden" name="_method" value="PUT">' : ''}
      <label>오늘의 기분</label>
      <div class="moods">${moods.map((m) => `
        <label><input type="radio" name="mood" value="${m}" ${m === current ? 'checked' : ''}> ${m}</label>`).join('')}
      </div>
      <label for="title">제목</label>
      <input type="text" id="title" name="title" maxlength="100" required value="${esc(diary.title)}">
      <label for="content">내용</label>
      <textarea id="content" name="content" required>${esc(diary.content)}</textarea>
      <div class="actions">
        <button class="btn primary" type="submit">${isEdit ? '수정 완료' : '저장하기'}</button>
        <a class="btn" href="${isEdit ? `/diaries/${diary.id}` : '/diaries'}">취소</a>
      </div>
    </form>`);
}

function notFound() {
  return layout('없음', '<p class="empty">일기를 찾을 수 없습니다.</p><p style="text-align:center"><a class="btn" href="/diaries">목록으로</a></p>');
}

module.exports = { list, detail, form, notFound };
