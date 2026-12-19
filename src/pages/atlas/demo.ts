import { chinese } from 'utils/locale';

export const preview =
  process.env.NODE_ENV !== 'test' && process.env.REACT_APP_DEMO !== 'false';

const subjects = [
  ['ENGL2000J', 'Academic Writing II'],
  ['CS4880J', 'Computer Vision'],
  ['ENGR1000J', 'Introduction to Engineering'],
  ['MATH2140J', 'Linear Algebra'],
  ['ECE2100J', 'Circuits and Signals'],
  ['PHYS1400J', 'Mechanics'],
  ['ME3200J', 'Mechanical Design'],
  ['AI3602', 'Data Analytics and Mining'],
  ['CHEM2100J', 'Organic Chemistry'],
  ['BUS3515J', 'Brand Management'],
  ['MSE2200J', 'Materials Science'],
  ['VE3000J', 'Digital Systems'],
  ['GEOS2100J', 'Earth Systems'],
  ['HIS2100J', 'World History'],
  ['POL3300J', 'Comparative Politics'],
  ['ART334', 'Performance Technology'],
  ['ENGL1000J', 'Academic Writing I'],
];
const professors = Array.from({ length: 6 }, (_, i) => ({
  id: i + 1,
  name:
    (chinese ? '示例教师 ' : 'Demo Instructor ') + String.fromCharCode(65 + i),
  courses: [] as string[],
  review_count: 0,
}));
const comments = chinese
  ? [
      '每周的练习和课堂例题联系很紧密，期末项目也给了我们充分的时间尝试自己的想法。',
      '前几周节奏偏快，建议课前先读一遍讲义。小组讨论对理解难点很有帮助。',
      '作业量有些集中，最后两周需要同时准备展示和考试，建议提前分配时间。',
    ]
  : [
      'The exercises build on class examples. We had time to try our own ideas in the final project.',
      'The first few weeks move quickly. Reading ahead and discussing examples with classmates helped.',
      'The presentation and exam fall close together. I would start the project a little earlier.',
    ];
const courses = subjects.map(([course_code, course_title], index) => {
  const id = [162, 220][index] || (index === 16 ? 22 : index + 1);
  const review_set = comments.slice(0, 3 - (index % 3)).map((text, i) => {
    const prof = professors[(index + i) % professors.length];
    prof.courses.push(course_code);
    prof.review_count++;
    return {
      id: id * 10 + i,
      professor: prof.name,
      comments: text,
      term: ['26FA', '26SP', '25FA'][i],
      created_at: new Date(Date.UTC(2026, 10 - i * 5, 12)).toISOString(),
      author_quality: [5, 3, 2][i],
      author_difficulty: 1 + ((index + i) % 5),
      kudos_count: 7 - i,
      dislike_count: i,
      user_vote: null,
    };
  });
  const n = review_set.length;
  return {
    id,
    course_code,
    course_title,
    department: course_code.replace(/\d.*$/, ''),
    instructors: review_set.map((r) => r.professor),
    terms: index % 2 ? ['26FA'] : ['26FA', '27SP'],
    review_set,
    review_count: n,
    quality_vote_count: n,
    difficulty_vote_count: n,
    quality_score: review_set.reduce((a, r) => a + r.author_quality, 0) / n,
    difficulty_score:
      review_set.reduce((a, r) => a + r.author_difficulty, 0) / n,
    professors_and_review_count: review_set.map((r) => [r.professor, 1]),
    courseoffering_set: review_set.map((r) => ({
      term: r.term,
      period: '',
      section: '01',
      instructors: [r.professor],
    })),
  };
});

function jsonResponse(value: unknown) {
  return new Response(JSON.stringify(value), {
    headers: { 'Content-Type': 'application/json' },
  });
}

export function demoResponse(path: string, method: string) {
  if (method !== 'GET') throw new Error('Read-only preview');
  const [route, query] = path.split('?');
  if (route === 'user/status/') return jsonResponse({ isAuthenticated: true });
  if (route === 'explore/')
    return jsonResponse({
      courses,
      professors,
      current_term: '26FA',
      next_term: '27SP',
    });
  const course = courses.find((c) => route.startsWith('courses/' + c.id + '/'));
  if (!course)
    throw new Error(
      chinese ? '预览版未收录此课程' : 'Course unavailable in preview',
    );
  if (route.endsWith('/syllabi/')) return jsonResponse([]);
  if (route.endsWith('/reviews/')) {
    const q = (new URLSearchParams(query).get('q') || '').toLowerCase();
    return jsonResponse(
      course.review_set.filter((r) =>
        (r.professor + ' ' + r.comments).toLowerCase().includes(q),
      ),
    );
  }
  return jsonResponse(course);
}
