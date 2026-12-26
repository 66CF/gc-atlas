import { chinese } from 'utils/locale';

import snapshot from './snapshot.json';

export const preview =
  process.env.NODE_ENV !== 'test' && process.env.REACT_APP_DEMO !== 'false';

function jsonResponse(value: unknown) {
  return new Response(JSON.stringify(value), {
    headers: { 'Content-Type': 'application/json' },
  });
}

export function demoResponse(path: string, method: string) {
  if (method !== 'GET') throw new Error('Read-only preview');
  const [route, query] = path.split('?');
  if (route === 'user/status/') return jsonResponse({ isAuthenticated: true });
  if (route === 'explore/') return jsonResponse(snapshot);
  const course = snapshot.courses.find(
    (c) =>
      route === 'courses/' + c.id + '/' ||
      route.startsWith('courses/' + c.id + '/'),
  );
  if (!course)
    throw new Error(
      chinese ? '预览版未收录此课程' : 'Course unavailable in preview',
    );
  if (route.endsWith('/syllabi/')) return jsonResponse([]);
  if (route.endsWith('/reviews/')) {
    const q = (new URLSearchParams(query).get('q') || '').toLowerCase();
    return jsonResponse(
      [...course.review_set].filter((r) =>
        (r.professor + ' ' + r.comments).toLowerCase().includes(q),
      ),
    );
  }
  const byProfessor =
    new URLSearchParams(query).get('review_sort_by') === 'professor';
  const review_set = [...course.review_set].sort((a, b) =>
    byProfessor
      ? a.professor.localeCompare(b.professor)
      : b.term.localeCompare(a.term),
  );
  return jsonResponse({ ...course, review_set });
}
