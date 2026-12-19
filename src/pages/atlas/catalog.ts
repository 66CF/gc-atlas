import { chinese } from 'utils/locale';

export interface Course {
  id: number;
  course_code: string;
  course_title: string;
  review_count: number;
  quality_score?: number;
  difficulty_score?: number;
  last_offered?: string;
  distribs?: { name: string }[];
}
export const field =
  'w-full rounded border border-solid border-light3 bg-white px-3 py-2 text-md text-dark1 focus:ring-2 focus:ring-primary';
export const panel = 'rounded-lg bg-white p-lg shadow-box';
export const score = (n?: number) => (n ? Number(n).toFixed(1) : '—');

export interface Entry extends Course {
  department: string;
  terms: string[];
  instructors: string[];
}
export interface Professor {
  id: number;
  name: string;
  courses: string[];
  review_count: number;
}
export interface Catalog {
  courses: Entry[];
  professors: Professor[];
  current_term: string;
  next_term: string;
}
export function termLabel(term: string) {
  if (chinese)
    return (
      '20' +
      term.slice(0, 2) +
      ' 年' +
      ({ SP: '春季', SU: '夏季', FA: '秋季' }[term.slice(2)] || '')
    );
  const season: Record<string, string> = {
    SP: 'Spring',
    SU: 'Summer',
    FA: 'Fall',
  };
  return (season[term.slice(2)] || '') + ' 20' + term.slice(0, 2);
}
export const normalize = (text: string) =>
  text.toLowerCase().replace(/\s+/g, '');
