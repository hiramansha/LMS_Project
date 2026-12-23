import express from 'express'; import cors from 'cors'; import mongoose from 'mongoose';
import jwt from 'jsonwebtoken'; import bcrypt from 'bcryptjs';
const { Schema, model } = mongoose, Id = Schema.Types.ObjectId;
const User = model('User', new Schema({ name: { type: String, required: true }, email: { type: String, required: true, unique: true }, password: String, role: { type: String, enum: ['admin', 'teacher', 'student'], default: 'student' } }));
const Course = model('Course', new Schema({
  title: { type: String, required: true }, description: String, price: { type: Number, default: 0, min: 0 }, teacher: { type: Id, ref: 'User' },
  lectures: [{ title: String, url: String }],
  students: [{ user: { type: Id, ref: 'User' }, paid: Number, done: [String] }],
  reviews: [{ user: Id, name: String, stars: { type: Number, min: 1, max: 5 }, text: String }],
  questions: [{ name: String, text: String }]
}));
const app = express(); app.use(cors(), express.json());
const h = fn => (req, res) => fn(req, res).catch(e => res.status(e.status || 400).json({ error: e.message }));
const fail = (message, status = 400) => { throw Object.assign(new Error(message), { status }); };
const auth = (...roles) => async (req, res, next) => {
  try {
    const { id } = jwt.verify((req.headers.authorization || '').slice(7), process.env.JWT_SECRET);
    req.user = await User.findById(id);
    if (!req.user) throw 0;
  } catch { return res.status(401).json({ error: 'Please log in' }); }
  if (roles.length && !roles.includes(req.user.role)) return res.status(403).json({ error: 'Not allowed' });
  next();
};
const session = u => ({ token: jwt.sign({ id: u.id }, process.env.JWT_SECRET, { expiresIn: '7d' }), user: { id: u.id, name: u.name, role: u.role } });
const owns = (u, c) => u.role === 'admin' || String(c.teacher) === u.id;
const enrolled = (u, c) => c.students.find(s => String(s.user) === u.id);
const find = async req => (await Course.findById(req.params.id)) || fail('Course not found', 404);
const view = (u, c) => {
  const e = enrolled(u, c), open = e || owns(u, c);
  return { id: c.id, title: c.title, description: c.description, price: c.price, reviews: c.reviews,
    enrolled: !!e, manage: owns(u, c), count: c.students.length, done: e?.done || [],
    lectures: open ? c.lectures : [], questions: open ? c.questions : [] };
};

app.post('/api/register', h(async (req, res) => {
  const { name, email, password } = req.body;
  if (String(password || '').length < 6) fail('Password needs 6 or more characters');
  if (await User.exists({ email: String(email) })) fail('Email already registered');
  res.json(session(await User.create({ name, email: String(email), password: await bcrypt.hash(password, 10) })));
}));
app.post('/api/login', h(async (req, res) => {
  const u = await User.findOne({ email: String(req.body.email) });
  if (!u || !(await bcrypt.compare(String(req.body.password), u.password))) fail('Wrong email or password', 401);
  res.json(session(u));
}));
app.get('/api/courses', auth(), h(async (req, res) => res.json((await Course.find()).map(c => view(req.user, c)))));
app.post('/api/courses', auth('admin', 'teacher'), h(async (req, res) => {
  const { title, description, price } = req.body;
  await Course.create({ title, description, price, teacher: req.user.id }); res.json({});
}));
app.delete('/api/courses/:id', auth('admin', 'teacher'), h(async (req, res) => {
  const c = await find(req); if (!owns(req.user, c)) fail('Not allowed', 403);
  await c.deleteOne(); res.json({});
}));
app.post('/api/courses/:id/:action', auth(), h(async (req, res) => {
  const c = await find(req), u = req.user, a = req.params.action, b = req.body, e = enrolled(u, c);
  if (a === 'enroll' && u.role === 'student') { if (!e) c.students.push({ user: u.id, paid: c.price }); }
  else if (a === 'lecture' && owns(u, c)) c.lectures.push({ title: b.title, url: b.url });
  else if (a === 'question' && (e || owns(u, c))) c.questions.push({ name: u.name, text: b.text });
  else if (a === 'review' && e) { c.reviews = c.reviews.filter(r => String(r.user) !== u.id); c.reviews.push({ user: u.id, name: u.name, stars: b.stars, text: b.text }); }
  else if (a === 'done' && e) { if (!e.done.includes(b.lecture)) e.done.push(String(b.lecture)); }
  else fail('Not allowed', 403);
  await c.save(); res.json({});
}));
app.get('/api/users', auth('admin'), h(async (req, res) => res.json(await User.find().select('name email role'))));
app.put('/api/users/:id', auth('admin'), h(async (req, res) => {
  if (req.params.id === req.user.id) fail('You cannot change your own role');
  await User.findByIdAndUpdate(req.params.id, { role: req.body.role }, { runValidators: true }); res.json({});
}));
app.get('/api/analytics', auth('admin'), h(async (req, res) => {
  const all = (await Course.find()).flatMap(c => c.students);
  res.json({ users: await User.countDocuments(), enrollments: all.length, revenue: all.reduce((s, x) => s + (x.paid || 0), 0) });
}));

await mongoose.connect(process.env.MONGO_URI);
if (!(await User.exists({ role: 'admin' }))) await User.create({ name: 'Admin', email: process.env.ADMIN_EMAIL, password: await bcrypt.hash(process.env.ADMIN_PASSWORD, 10), role: 'admin' });
const requireRole = (role) => (req, res, next) => {
  const userRole = req.user?.role || req.role;
  if (userRole !== role) return res.status(403).json({ message: 'Forbidden' });
  next();
};
app.get('/api/admin/users', auth, requireRole('admin'), async (req, res) => {
  const users = await User.find({}, '-password').sort({ _id: -1 });
  res.json(users);
});
app.patch('/api/admin/users/:id/role', auth, requireRole('admin'), async (req, res) => {
  const user = await User.findByIdAndUpdate(req.params.id, { role: req.body.role }, { new: true }).select('-password');
  res.json(user);
});
app.listen(5000, () => console.log('API on http://localhost:5000'));
