// 일기 CRUD 라우터  (/diaries)
const express = require('express');
const { connect, Diary, mongoose } = require('../db');
const view = require('../views');

const router = express.Router();
const MOODS = ['😊', '😐', '😢', '😡', '😴'];

// 모든 요청 전에 DB 연결
router.use(async (req, res, next) => {
  try { await connect(); next(); } catch (e) { next(e); }
});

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
    const rows = await Diary.find().sort({ created_at: -1 });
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
    const diary = await Diary.create(v);
    res.redirect(`/diaries/${diary.id}`);
  } catch (e) { next(e); }
});

// id 형식(ObjectId) 확인
router.param('id', (req, res, next, id) => {
  if (!mongoose.isValidObjectId(id)) return res.status(404).send(view.notFound());
  next();
});

// [R] 상세  GET /diaries/:id
router.get('/:id', async (req, res, next) => {
  try {
    const diary = await Diary.findById(req.params.id);
    if (!diary) return res.status(404).send(view.notFound());
    res.send(view.detail(diary));
  } catch (e) { next(e); }
});

// 수정 화면  GET /diaries/:id/edit
router.get('/:id/edit', async (req, res, next) => {
  try {
    const diary = await Diary.findById(req.params.id);
    if (!diary) return res.status(404).send(view.notFound());
    res.send(view.form({ moods: MOODS, diary }));
  } catch (e) { next(e); }
});

// [U] 수정  PUT /diaries/:id
router.put('/:id', async (req, res, next) => {
  try {
    const v = validate(req.body);
    if (v.error) {
      return res.status(400).send(view.form({ moods: MOODS, diary: { ...req.body, id: req.params.id }, error: v.error }));
    }
    const diary = await Diary.findByIdAndUpdate(req.params.id, v, { new: true, runValidators: true });
    if (!diary) return res.status(404).send(view.notFound());
    res.redirect(`/diaries/${diary.id}`);
  } catch (e) { next(e); }
});

// [D] 삭제  DELETE /diaries/:id
router.delete('/:id', async (req, res, next) => {
  try {
    await Diary.findByIdAndDelete(req.params.id);
    res.redirect('/diaries');
  } catch (e) { next(e); }
});

module.exports = router;