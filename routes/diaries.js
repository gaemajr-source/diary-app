// 일기 CRUD 라우터  (/diaries)
const express = require('express');
const db = require('../db');
const view = require('../views');

const router = express.Router();
const MOODS = ['😊', '😐', '😢', '😡', '😴'];

// 입력값 검사
function validate(body) {
  const title = (body.title || '').trim();
  const content = (body.content || '').trim();
  const mood = MOODS.includes(body.mood) ? body.mood : MOODS[0];
  if (!title || !content) return { error: '제목과 내용을 모두 입력하세요.' };
  if (title.length > 100) return { error: '제목은 100자 이내로 입력하세요.' };
  return { title, content, mood };
}

// [R] 목록  GET /diaries
router.get('/', async (req, res, next) => {
  try {
    const { rows } = await db.query(
      'SELECT id, title, mood, created_at FROM diaries ORDER BY created_at DESC'
    );
    res.send(view.list(rows));
  } catch (e) { next(e); }
});

// 쓰기 화면  GET /diaries/new
router.get('/new', (req, res) => {
  res.send(view.form({ moods: MOODS }));
});

// [C] 쓰기  POST /diaries
router.post('/', async (req, res, next) => {
  try {
    const v = validate(req.body);
    if (v.error) return res.status(400).send(view.form({ moods: MOODS, diary: req.body, error: v.error }));
    const { rows } = await db.query(
      'INSERT INTO diaries (title, content, mood) VALUES ($1, $2, $3) RETURNING id',
      [v.title, v.content, v.mood]
    );
    res.redirect(`/diaries/${rows[0].id}`);
  } catch (e) { next(e); }
});

// id 숫자 확인
router.param('id', (req, res, next, id) => {
  if (!/^\d+$/.test(id)) return res.status(404).send(view.notFound());
  next();
});

// [R] 상세  GET /diaries/:id
router.get('/:id', async (req, res, next) => {
  try {
    const { rows } = await db.query('SELECT * FROM diaries WHERE id = $1', [req.params.id]);
    if (!rows[0]) return res.status(404).send(view.notFound());
    res.send(view.detail(rows[0]));
  } catch (e) { next(e); }
});

// 수정 화면  GET /diaries/:id/edit
router.get('/:id/edit', async (req, res, next) => {
  try {
    const { rows } = await db.query('SELECT * FROM diaries WHERE id = $1', [req.params.id]);
    if (!rows[0]) return res.status(404).send(view.notFound());
    res.send(view.form({ moods: MOODS, diary: rows[0] }));
  } catch (e) { next(e); }
});

// [U] 수정  PUT /diaries/:id
router.put('/:id', async (req, res, next) => {
  try {
    const v = validate(req.body);
    if (v.error) {
      return res.status(400).send(view.form({ moods: MOODS, diary: { ...req.body, id: req.params.id }, error: v.error }));
    }
    const result = await db.query(
      'UPDATE diaries SET title = $1, content = $2, mood = $3, updated_at = NOW() WHERE id = $4',
      [v.title, v.content, v.mood, req.params.id]
    );
    if (result.rowCount === 0) return res.status(404).send(view.notFound());
    res.redirect(`/diaries/${req.params.id}`);
  } catch (e) { next(e); }
});

// [D] 삭제  DELETE /diaries/:id
router.delete('/:id', async (req, res, next) => {
  try {
    await db.query('DELETE FROM diaries WHERE id = $1', [req.params.id]);
    res.redirect('/diaries');
  } catch (e) { next(e); }
});

module.exports = router;
