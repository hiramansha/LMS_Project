import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './style.css';



function getCourseImage(course, idx = 0) {
  const t = String(course?.title || '').toLowerCase();
  if (t.includes('full-stack') || t.includes('web')) return '/images/course-2.svg';
  if (t.includes('prompt') || t.includes('rag')) return '/images/course-3.svg';
  if (t.includes('next') || t.includes('react native')) return '/images/course-10.svg';
  if (t.includes('react')) return '/images/course-4.svg';
  if (t.includes('python') || t.includes('data science')) return '/images/course-5.svg';
  if (t.includes('figma') || t.includes('ui/ux')) return '/images/course-6.svg';
  if (t.includes('node') || t.includes('api')) return '/images/course-7.svg';
  if (t.includes('machine learning')) return '/images/course-8.svg';
  if (t.includes('data structures') || t.includes('algorithm')) return '/images/course-9.svg';
  if (t.includes('sql') || t.includes('mongodb')) return '/images/course-11.svg';
  if (t.includes('ai')) return '/images/course-1.svg';
  return '/images/course-' + (((Number(idx) || 0) % 11) + 1) + '.svg';
};
const courseThumb = (c, idx = 0) => {
  const t = (c?.title || '').toLowerCase();
  if (t.includes('full-stack') || t.includes('web')) return '/images/course-1.svg';
  if (t.includes('prompt') || t.includes('ai')) return '/images/course-2.svg';
  if (t.includes('next') || t.includes('react')) return '/images/course-3.svg';
  if (t.includes('python') || t.includes('data science')) return '/images/course-4.svg';
  if (t.includes('figma') || t.includes('ui/ux')) return '/images/course-5.svg';
  if (t.includes('node') || t.includes('api')) return '/images/course-6.svg';
  if (t.includes('machine learning')) return '/images/course-7.svg';
  if (t.includes('structures') || t.includes('algorithms')) return '/images/course-8.svg';
  if (t.includes('native') || t.includes('mobile')) return '/images/course-9.svg';
  if (t.includes('sql') || t.includes('mongodb')) return '/images/course-10.svg';
};
const saved = () => JSON.parse(localStorage.getItem('lms') || 'null');
async function api(path, body, method = body ? 'POST' : 'GET') {
  const r = await fetch('/api' + path, { method, headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + saved()?.token }, body: body && JSON.stringify(body) });
  const data = await r.json();
  if (!r.ok) throw new Error(data.error);
  return data;
}
function Form({ fields, label, onSubmit }) {
  return <form onSubmit={async e => { e.preventDefault(); const f = e.target; try { await onSubmit(Object.fromEntries(new FormData(f))); f.reset(); } catch (x) { alert(x.message); } }}>
    {fields.map(([name, text, type = 'text']) => <input key={name} name={name} placeholder={text} type={type} required />)}<button>{label}</button>
  </form>;
}
const youtube = url => url.match(/(?:v=|youtu\.be\/)([\w-]{11})/)?.[1];

function courseImage(c, idx = 0) {
  const t = String(c?.title || '').toLowerCase();
  if (t.includes('full-stack') || t.includes('web')) return '/images/course-2.svg';
  if (t.includes('prompt') || t.includes('rag')) return '/images/course-3.svg';
  if (t.includes('next')) return '/images/course-4.svg';
  if (t.includes('python') || t.includes('data science')) return '/images/course-5.svg';
  if (t.includes('figma') || t.includes('ui/ux')) return '/images/course-6.svg';
  if (t.includes('node') || t.includes('api')) return '/images/course-7.svg';
  if (t.includes('machine learning')) return '/images/course-8.svg';
  if (t.includes('data structures') || t.includes('algorithm')) return '/images/course-9.svg';
  if (t.includes('react native') || t.includes('mobile')) return '/images/course-10.svg';
  if (t.includes('sql') || t.includes('mongodb')) return '/images/course-11.svg';
  if (t.includes('ai')) return '/images/course-1.svg';
  return '/images/course-' + (((Number(idx) || 0) % 11) + 1) + '.svg';
}
function Course({ c, role, run , idx = 0 }) {
  const [open, setOpen] = useState(false);
  const act = (a, body = {}) => run(() => api(`/courses/${c.id}/${a}`, body));
  const rating = c.reviews.length ? (c.reviews.reduce((s, r) => s + r.stars, 0) / c.reviews.length).toFixed(1) : 'none';
  return <article>
    <h2><img />src={getCourseImage(c, idx)}
  alt={c.title}
  className="course-img"
  loading="lazy"
  onError={(e) => {
    e.currentTarget.src = `/images/course-${((Number(idx) || 0) % 10) + 1}.svg`;
  }}
/>
{c.title}</h2><p>{c.description}</p><p>Rs {c.price}, students: {c.count}, rating: {rating}</p>
    {role === 'student' && !c.enrolled && <button onClick={() => act('enroll')}>Enroll (demo payment)</button>}
    <button onClick={() => setOpen(!open)}>{open ? 'Close' : 'Open'}</button>
    {c.manage && <button onClick={() => confirm('Delete this course?') && run(() => api('/courses/' + c.id, null, 'DELETE'))}>Delete</button>}
    {open && <>
      {c.enrolled && <p>Progress: {c.done.length} of {c.lectures.length} lectures</p>}
      {c.lectures.map(l => <div key={l._id}><h3>{l.title}</h3>
        {youtube(l.url) ? <iframe src={'https://www.youtube.com/embed/' + youtube(l.url)} title={l.title} allowFullScreen /> : /^https?:/.test(l.url) && <a href={l.url} target="_blank" rel="noreferrer">Open lecture</a>}
        {c.enrolled && (c.done.includes(l._id) ? <p>Completed</p> : <button onClick={() => act('done', { lecture: l._id })}>Mark complete</button>)}
      </div>)}
      {c.manage && <Form label="Add lecture" fields={[['title', 'Lecture title'], ['url', 'Video link', 'url']]} onSubmit={b => act('lecture', b)} />}
      {(c.enrolled || c.manage) && <><h3>Questions and answers</h3>{c.questions.map(q => <p key={q._id}><b>{q.name}:</b> {q.text}</p>)}<Form label="Post" fields={[['text', 'Question or answer']]} onSubmit={b => act('question', b)} /></>}
      <h3>Reviews</h3>{c.reviews.map(r => <p key={r._id}><b>{r.name}</b> ({r.stars}/5): {r.text}</p>)}
      {c.enrolled && <Form label="Post review" fields={[['stars', 'Stars 1 to 5', 'number'], ['text', 'Your review']]} onSubmit={b => act('review', b)} />}
    </>}
  </article>;
}

function App() {
  const [me, setMe] = useState(saved()?.user), [courses, setCourses] = useState([]), [users, setUsers] = useState([]), [stats, setStats] = useState(), [isNew, setNew] = useState(false);
  const load = async () => {
    setCourses(await api('/courses'));
    if (me.role === 'admin') { setUsers(await api('/users')); setStats(await api('/analytics')); }
  };
  const logout = () => { localStorage.removeItem('lms'); setMe(null); };
  const run = async fn => { try { await fn(); await load(); } catch (e) { alert(e.message); } };
  useEffect(() => { if (me) load().catch(logout); }, [me]);
  if (!me) return <><h1>LMS {isNew ? 'sign up' : 'login'}</h1>
    <Form key={String(isNew)} label={isNew ? 'Create account' : 'Log in'} fields={[...(isNew ? [['name', 'Full name']] : []), ['email', 'Email', 'email'], ['password', 'Password', 'password']]}
      onSubmit={async b => { const s = await api(isNew ? '/register' : '/login', b); localStorage.setItem('lms', JSON.stringify(s)); setMe(s.user); }} />
    <button onClick={() => setNew(!isNew)}>{isNew ? 'I have an account' : 'New student'}</button></>;
  return <><h1>Learning Management System</h1><p>{me.name} ({me.role}) <button onClick={logout}>Log out</button></p>
    {me.role === 'admin' && stats && <article><p>Users: {stats.users}, enrollments: {stats.enrollments}, demo revenue: Rs {stats.revenue}</p>
      {users.filter(u => u._id !== me.id).map(u => <p key={u._id}>{u.name}, {u.email} <select value={u.role} onChange={e => run(() => api('/users/' + u._id, { role: e.target.value }, 'PUT'))}><option>student</option><option>teacher</option><option>admin</option></select></p>)}</article>}
    {me.role !== 'student' && <Form label="Add course" fields={[['title', 'Course title'], ['description', 'Description'], ['price', 'Price', 'number']]} onSubmit={b => run(() => api('/courses', b))} />}
    {courses.map((c, idx) => <Course key={c.id} c={c} role={me.role} run={run} />)}
  </>;
}
createRoot(document.getElementById('root')).render(<App />);
