import mongoose from 'mongoose';

const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/lms';

const courseSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, unique: true },
    category: { type: String, default: 'Web Dev' },
    level: { type: String, default: 'Beginner' },
    price: { type: Number, default: 0 },
    instructorName: { type: String, default: 'Hira Mansha' },
    image: { type: String, default: '/images/course-1.svg' },
    description: { type: String, default: '' },
    lectures: [{ title: String, videoUrl: String }]
  },
  { strict: false }
);

const Course = mongoose.models.Course || mongoose.model('Course', courseSchema);

const courses = [
  { title: 'Full-Stack Web Development', category: 'Web Dev', level: 'Beginner', price: 49, image: '/images/course-1.svg', description: 'HTML, CSS, JavaScript, React, Node.js aur MongoDB.' },
  { title: 'AI & Prompt Engineering', category: 'AI & Data', level: 'Beginner', price: 59, image: '/images/course-2.svg', description: 'LLMs, prompt design, RAG workflows aur AI apps.' },
  { title: 'React & Next.js Mastery', category: 'Web Dev', level: 'Intermediate', price: 65, image: '/images/course-3.svg', description: 'App Router, SSR, state management aur performance.' },
  { title: 'Python for Data Science', category: 'AI & Data', level: 'Beginner', price: 45, image: '/images/course-4.svg', description: 'NumPy, Pandas, visualization aur data cleaning.' },
  { title: 'UI/UX & Figma Design System', category: 'Design', level: 'Beginner', price: 39, image: '/images/course-5.svg', description: 'Wireframes, components, auto-layout aur prototypes.' },
  { title: 'Node.js & REST APIs', category: 'Web Dev', level: 'Intermediate', price: 55, image: '/images/course-6.svg', description: 'Express, JWT auth, RBAC aur MongoDB aggregation.' },
  { title: 'Machine Learning Foundations', category: 'AI & Data', level: 'Intermediate', price: 75, image: '/images/course-7.svg', description: 'Regression, classification, evaluation aur deployment.' },
  { title: 'Data Structures & Algorithms', category: 'Computer Science', level: 'Intermediate', price: 50, image: '/images/course-8.svg', description: 'Arrays, trees, graphs, DP aur interview prep.' },
  { title: 'React Native Mobile Apps', category: 'Mobile Dev', level: 'Intermediate', price: 69, image: '/images/course-9.svg', description: 'Cross-platform iOS/Android UI, navigation aur APIs.' },
  { title: 'SQL & MongoDB Architecture', category: 'Database', level: 'Beginner', price: 40, image: '/images/course-10.svg', description: 'Indexing, schemas, joins aur query optimization.' }
];

await mongoose.connect(uri);
for (const c of courses) {
  await Course.updateOne({ title: c.title }, { $set: c }, { upsert: true });
}
console.log(`Seeded ${courses.length} courses.`);
await mongoose.disconnect();
