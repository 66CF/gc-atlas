import React, { useState } from 'react';
import {
  Calendar,
  ChevronsDown,
  Edit3,
  FileText,
  MessageSquare,
  Star,
} from 'react-feather';
import { Link, useHistory, useLocation, useParams } from 'react-router-dom';

import TabContainer from 'components/display/TabContainer';
import { Button } from 'components/ui/button';
import {
  CourseCode,
  CourseCodeAndNameSection,
  CourseCodeAndStar,
  CourseDescriptionSection,
  CourseInfoHeaderWrapper,
  CourseName,
  CourseNameWrapper,
  Description,
} from 'pages/coursePage/styles/CourseInfoHeader';
import {
  Column1,
  Column2,
  ColumnWrapper,
  CoursePageWrapper,
} from 'pages/coursePage/styles/CoursePage';
import { ProfName } from 'pages/explorePage/styles/ExplorePage';
import { chinese, t } from 'utils/locale';
import { formatCourseCode } from 'utils/Misc';

import { api, useAction, useData } from './api';
import { Catalog, Course, panel, score } from './catalog';
import { preview } from './demo';
import { reviewGrade } from './reviewGrade';
import { subjectArt } from './subject';
import Syllabi, { Content } from './Syllabi';

import './reviews.css';
import './summary.css';
import './writer.css';

interface Review {
  id: number;
  professor: string;
  term: string;
  comments: string;
  created_at?: string;
  kudos_count: number;
  dislike_count: number;
  user_vote: boolean | null;
  author_quality: number | null;
  author_difficulty: number | null;
}
interface Info extends Course {
  description: string;
  course_topics: string[];
  xlist: { id: number; short_name: string }[];
  courseoffering_set: {
    term: string;
    period: string;
    section: string;
    instructors: string[];
  }[];
  review_set: Review[];
  can_write_review: boolean;
  professors_and_review_count: [string, number][];
  quality_vote?: { value: number };
  difficulty_vote?: { value: number };
  quality_vote_count: number;
  difficulty_vote_count: number;
}

function Ratings({ course, reload }: { course: Info; reload: () => void }) {
  const { run, error, busy } = useAction();
  return (
    <section className={panel + ' flex flex-wrap gap-xl'}>
      {preview && course.quality_vote_count > 0 && (
        <span className="text-sm text-dark2">
          {chinese
            ? '评分为模拟数据，仅用于演示'
            : 'Sample ratings for demonstration only'}
        </span>
      )}
      {(['quality', 'difficulty'] as const).map((k) => (
        <div key={k}>
          <strong className="capitalize">
            {k === 'quality' ? t('Quality') : t('Difficulty')} ·{' '}
            {score(course[`${k}_score`])}
          </strong>{' '}
          ({course[`${k}_vote_count`]} {chinese ? '人评分' : 'ratings'})
          <div className="mt-sm flex">
            {[1, 2, 3, 4, 5].map((value) => (
              <Button
                key={value}
                size="icon"
                variant="link"
                disabled={preview || busy}
                aria-label={k + ' ' + value}
                aria-pressed={course[`${k}_vote`]?.value === value}
                onClick={() =>
                  run(async () => {
                    await api('courses/' + course.id + '/vote/', {
                      value,
                      forLayup: k === 'difficulty',
                    });
                    reload();
                  })
                }
              >
                <Star
                  className={
                    (course[`${k}_vote`]?.value || 0) >= value
                      ? 'fill-accent text-courses'
                      : 'text-dark3'
                  }
                />
              </Button>
            ))}
          </div>
        </div>
      ))}
      {error && <p role="alert">{error}</p>}
    </section>
  );
}

function ReviewTerm({ course, current }: { course: Info; current?: string }) {
  const known = new Set([
    current,
    course.last_offered,
    ...(course.courseoffering_set || []).map((item) => item.term),
    ...course.review_set.map((review) => review.term),
  ]);
  const rank = (term: string) =>
    Number(term.slice(0, 2)) * 3 + ['SP', 'SU', 'FA'].indexOf(term.slice(2));
  const terms = Array.from(known)
    .filter((term): term is string => !!term && /^\d{2}(SP|SU|FA)$/.test(term))
    .filter((term) => !current || rank(term) <= rank(current))
    .sort((a, b) => rank(b) - rank(a))
    .slice(0, 6);
  return (
    <>
      <label>
        {t('Term')}
        <input
          required
          name="term"
          list="review-terms"
          pattern="[0-9]{2}([Ss][PpUu]|[Ff][Aa])"
          placeholder="26FA"
        />
      </label>
      <datalist id="review-terms">
        {terms.map((code) => (
          <option key={code} value={code} />
        ))}
      </datalist>
    </>
  );
}

function Editor({
  course,
  reload,
  currentTerm,
}: {
  course: Info;
  reload: () => void;
  currentTerm?: string;
}) {
  const { run, error, busy } = useAction();
  const [text, setText] = useState('');
  const mine = useData<Review[]>(
    course.can_write_review
      ? ''
      : 'courses/' + course.id + '/reviews/?author=me',
  );
  return (
    <section className="atlas-writer">
      {course.can_write_review ? (
        <details open>
          <summary className="aw-heading">
            <Edit3 size={18} aria-hidden="true" />
            {t('Write a review')}
            <span>{course.course_code}</span>
            <ChevronsDown size={16} aria-hidden="true" />
          </summary>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const form = new FormData(e.currentTarget);
              run(async () => {
                await api('courses/' + course.id + '/reviews/', {
                  term: String(form.get('term')).toUpperCase(),
                  professor: form.get('professor'),
                  comments: text,
                });
                setText('');
                reload();
              });
            }}
          >
            <ReviewTerm course={course} current={currentTerm} />
            <label>
              {t('Professor')}
              <input
                required
                name="professor"
                list="professors"
                placeholder={t('Full name')}
              />
            </label>
            <datalist id="professors">
              {course.professors_and_review_count?.map(([name]) => (
                <option key={name} value={name} />
              ))}
            </datalist>
            <label className="aw-body">
              {t('Review · Markdown supported')}
              <textarea
                required
                rows={5}
                placeholder={
                  chinese
                    ? '这门课的授课、作业和考核体验如何？你会推荐给哪些同学？'
                    : 'How were the lectures, assignments and exams? Who would you recommend this course to?'
                }
                value={text}
                onChange={(e) => setText(e.target.value)}
              />
            </label>
            {text && (
              <details>
                <summary>{t('Preview')}</summary>
                <Content text={text} />
              </details>
            )}
            <footer>
              <button
                className="aw-submit"
                type="submit"
                disabled={preview || busy || !text.trim()}
              >
                {t('Post review')}
              </button>
            </footer>
          </form>
        </details>
      ) : (
        <>
          {mine.data?.length
            ? mine.data.map((r) => (
                <div key={r.id}>
                  <strong>
                    {chinese ? '我的评价' : 'Your review'} · {r.term}
                  </strong>
                  <Content text={r.comments} />
                  <Button
                    variant="destructive"
                    disabled={preview || busy}
                    onClick={() => {
                      if (window.confirm(t('Delete your review?')))
                        run(async () => {
                          await api(
                            'reviews/' + r.id + '/',
                            undefined,
                            'DELETE',
                          );
                          reload();
                        });
                    }}
                  >
                    {t('Delete review')}
                  </Button>
                </div>
              ))
            : mine.error ||
              t('You cannot submit another review for this course.')}
        </>
      )}
      {error && <p role="alert">{error}</p>}
    </section>
  );
}

function ReviewThumb({ down = false }: { down?: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 32 32"
      fill="currentColor"
      className={down ? 'review-down' : undefined}
    >
      <path d="M8 18 11 14Q16 9 16 3C16 1 20 1 20 5Q20 9 18 12H27Q30 12 30 16H21V17.3H29L28 21H22V22.3H27.6L26 26H21V27.3H25Q24 30 21 30H12Z" />
      <rect
        x="2"
        y="19"
        width="5"
        height="12"
        rx="1.5"
        transform="rotate(-18 4 25)"
      />
    </svg>
  );
}

function ReviewHeader({ review }: { review: Review }) {
  const {
    author_quality: quality,
    author_difficulty: difficulty,
    professor,
    term,
  } = review;
  const key = 'atlas:starred-review:' + review.id;
  const [saved, setSaved] = useState(() => localStorage.getItem(key) === '1');
  const positive = quality != null && quality >= 4;
  const negative = quality != null && quality <= 2;
  const title = positive
    ? chinese
      ? '推荐'
      : 'Recommended'
    : negative
    ? chinese
      ? '不推荐'
      : 'Not Recommended'
    : quality === 3
    ? chinese
      ? '中立'
      : 'Mixed'
    : professor;
  const details = [
    term?.trim(),
    quality && t('Quality') + ' ★' + quality + '/5',
    difficulty && t('Difficulty') + ' ★' + difficulty + '/5',
  ].filter(Boolean);
  return (
    <header>
      <span className={'review-icon' + (negative ? ' negative' : '')}>
        {positive || negative ? (
          <ReviewThumb down={negative} />
        ) : (
          <MessageSquare aria-hidden="true" size={23} />
        )}
      </span>
      <div className="review-heading">
        <h3
          title={
            quality
              ? chinese
                ? '根据作者当前课程质量评分显示'
                : 'Based on the author’s current quality rating'
              : undefined
          }
        >
          {quality && professor ? `${title}@${professor}` : title}
        </h3>
        <div className="review-ratings">{details.join(' · ')}</div>
      </div>
      <button
        type="button"
        className="review-save"
        aria-pressed={saved}
        title={
          chinese ? '在此浏览器收藏评价' : 'Bookmark review in this browser'
        }
        onClick={() => {
          if (saved) localStorage.removeItem(key);
          else localStorage.setItem(key, '1');
          setSaved(!saved);
        }}
      >
        <Star size={16} fill="currentColor" aria-hidden="true" />
      </button>
    </header>
  );
}

function Reviews({ rows, reload }: { rows: Review[]; reload: () => void }) {
  const { busy, error, run } = useAction();
  return (
    <>
      {error && <p role="alert">{error}</p>}
      <div className="grid min-w-0 gap-[16px]">
        {rows.map((r) => (
          <article className="atlas-review" key={r.id}>
            <ReviewHeader review={r} />
            {r.created_at && (
              <time dateTime={r.created_at}>
                {chinese ? '发布于：' : 'Posted: '}
                {new Date(r.created_at).toLocaleDateString(
                  chinese ? 'zh-CN' : 'en-US',
                  {
                    month: 'long',
                    day: 'numeric',
                    year:
                      new Date(r.created_at).getFullYear() ===
                      new Date().getFullYear()
                        ? undefined
                        : 'numeric',
                  },
                )}
              </time>
            )}
            <div className="review-body">
              <Content text={r.comments} />
            </div>
            <footer>
              <p>
                {chinese ? '这篇评价是否有价值？' : 'Was this review helpful?'}
              </p>
              <div className="review-actions">
                {[true, false].map((up) => (
                  <button
                    type="button"
                    key={String(up)}
                    disabled={preview || busy}
                    aria-pressed={r.user_vote === up}
                    onClick={() =>
                      run(async () => {
                        await api('reviews/' + r.id + '/vote/', {
                          is_kudos: up,
                        });
                        reload();
                      })
                    }
                  >
                    <ReviewThumb down={!up} />
                    {chinese ? (up ? '是' : '否') : up ? 'Yes' : 'No'}
                  </button>
                ))}
              </div>
              {[r.kudos_count, r.dislike_count].map(
                (count, i) =>
                  count > 0 && (
                    <p key={i}>
                      {chinese
                        ? `${count} 人觉得这篇评价${i ? '没有' : '有'}价值`
                        : `${count} ${
                            count === 1 ? 'person' : 'people'
                          } found this review ${i ? 'unhelpful' : 'helpful'}`}
                    </p>
                  ),
              )}
            </footer>
          </article>
        ))}
      </div>
      {!rows.length && <p>{t('No reviews found.')}</p>}
    </>
  );
}

export default function Detail({
  signed,
  staff,
  catalog,
  refresh,
}: {
  catalog?: Catalog;
  refresh: () => void;
  signed: boolean;
  staff: boolean;
}) {
  const { id } = useParams<{ id: string }>();
  const history = useHistory();
  const { pathname, search } = useLocation();
  const searching = pathname.endsWith('/review_search');
  const query = new URLSearchParams(search).get('q') || '';
  const [teacher, setTeacher] = useState(
    () => new URLSearchParams(search).get('teacher') || '',
  );
  const [term, setTerm] = useState(
    () => new URLSearchParams(search).get('term') || '',
  );
  const [kind, setKind] = useState('');
  const [chart, setChart] = useState(false);
  const [sort, setSort] = useState('term');
  const path = 'courses/' + id + '/';
  const {
    data: c,
    error,
    reload: refetch,
  } = useData<Info>(
    path + '?review_sort_by=' + (sort === 'professor' ? 'professor' : 'term'),
  );
  const results = useData<Review[]>(
    signed && searching ? path + 'reviews/?q=' + encodeURIComponent(query) : '',
  );
  if (!c) return <p>{error || t('Loading course…')}</p>;
  const reload = () => {
    refetch();
    refresh();
  };
  const schedule = () => (
    <div className="atlas-schedule">
      {c.course_topics?.map((topic) => (
        <p key={topic}>• {topic}</p>
      ))}
      {c.distribs?.map((d) => (
        <span key={d.name} className="mr-sm rounded bg-light1 p-xs">
          {d.name}
        </span>
      ))}
      {c.xlist?.map((x) => (
        <Link key={x.id} className="mr-sm" to={'/course/' + x.id}>
          {x.short_name}
        </Link>
      ))}
      {c.courseoffering_set?.map((o) => (
        <p key={o.term + o.section}>
          {o.term} · {o.section} {o.period} · {o.instructors?.join(', ')}
        </p>
      ))}
      {!c.courseoffering_set?.length && (
        <p>
          {chinese ? '最近开课' : 'Last offered'} ·{' '}
          {c.last_offered || t('Unknown')}
        </p>
      )}
    </div>
  );
  const rows = searching ? results.data || [] : c.review_set;
  const counts = new Map<string, number>();
  for (const row of rows)
    counts.set(row.professor, (counts.get(row.professor) || 0) + 1);
  const names = Array.from(
    new Set([...c.review_set.map((r) => r.professor), teacher]),
  )
    .filter(Boolean)
    .sort((a, b) => a.localeCompare(b));
  const terms = Array.from(
    new Set(c.review_set.map((r) => r.term).filter(Boolean)),
  )
    .sort()
    .reverse();
  const now = new Date();
  const since = new Date(now);
  since.setFullYear(now.getFullYear() - 1);
  const recent = c.review_set.filter((r) => {
    const date = Date.parse(r.created_at || '');
    return date >= since.getTime() && date <= now.getTime();
  });
  const visible = rows.filter(
    (r) =>
      (!kind ||
        (r.author_quality != null &&
          (kind === 'up' ? r.author_quality >= 4 : r.author_quality <= 2))) &&
      (!teacher || teacher === r.professor) &&
      (!term || term === r.term),
  );
  if (sort === 'easy' || sort === 'hard') {
    const direction = sort === 'easy' ? 1 : -1;
    visible.sort((a, b) => {
      const x = a.author_difficulty;
      const y = b.author_difficulty;
      if (x == null || y == null) return Number(x == null) - Number(y == null);
      return direction * (x - y);
    });
  }
  const termCounts = new Map<string, number>();
  for (const row of visible) {
    const label = row.term || (chinese ? '学期未知' : 'Unknown');
    termCounts.set(label, (termCounts.get(label) || 0) + 1);
  }
  const histogram = Array.from(termCounts, ([label, count]) => ({
    label,
    count,
  }));
  const max = Math.max(1, ...histogram.map((item) => item.count));
  const verdict = (items: Review[]) => {
    const grade = reviewGrade(items, chinese);
    return (
      <span
        data-tone={grade.tone}
        title={
          grade.total
            ? chinese
              ? `${grade.rate}% 推荐（${grade.yes}/${grade.total}）`
              : `${grade.rate}% positive (${grade.yes}/${grade.total})`
            : grade.label
        }
      >
        {grade.label}
      </span>
    );
  };
  const positive = chinese ? '好评' : 'Positive';
  const negative = chinese ? '差评' : 'Negative';
  const byTerm = chinese ? '按学期统计评价' : 'Reviews by term';
  const reviews = () => (
    <div className="atlas-review-list grid min-w-0 gap-md">
      {!preview && signed && !searching && (
        <Editor
          course={c}
          reload={reload}
          currentTerm={catalog?.current_term}
        />
      )}
      <section className="atlas-summary">
        <div className="ar-title">
          <h2>
            {c.course_code}
            {chinese ? ' 的课程评价' : ' Course Reviews'}
          </h2>
        </div>
        {!signed ? (
          <div className="ar-login">
            {c.review_count} {chinese ? '篇评价' : 'reviews'} ·{' '}
            <Link to="/login">
              {t('Sign in to read reviews and rate this course')}
            </Link>
          </div>
        ) : (
          <>
            <div className="ar-stats">
              <div className="ar-score">
                <div className="ar-caption">
                  {chinese ? '课程总体评价' : 'Overall reviews'}
                </div>
                <div className="ar-grade">{verdict(c.review_set)}</div>
                <span className="ar-count">
                  {chinese
                    ? `（${c.review_count} 篇评价）`
                    : `(${c.review_count} reviews)`}
                </span>
              </div>
              <div className="ar-lines">
                <div>
                  {chinese ? '历年课程评价：' : 'All Reviews:'}
                  <span className="ar-number">
                    {c.review_count.toLocaleString()}
                  </span>
                  {verdict(c.review_set)}
                </div>
                <div>
                  {chinese ? '近一年课程评价：' : 'Past year:'}
                  <span className="ar-number">{recent.length}</span>
                  {verdict(recent)}
                </div>
              </div>
            </div>
            {preview &&
              (c.quality_vote_count > 0 || c.difficulty_vote_count > 0) && (
                <p className="mb-sm text-center text-sm">
                  {chinese
                    ? '评分为模拟数据，仅用于演示'
                    : 'Sample ratings for demonstration only'}
                </p>
              )}
            <div className="ar-tools">
              <label>
                {chinese ? '评价类型' : 'Review Type'}
                <select value={kind} onChange={(e) => setKind(e.target.value)}>
                  <option value="">{chinese ? '全部' : 'All'}</option>
                  <option value="up">{positive}</option>
                  <option value="down">{negative}</option>
                </select>
              </label>
              <label>
                {chinese ? '授课教师' : 'Instructor'}
                <select
                  aria-label={
                    chinese ? '按教师筛选评价' : 'Filter reviews by instructor'
                  }
                  value={teacher}
                  onChange={(e) => setTeacher(e.target.value)}
                >
                  <option value="">
                    {t('All professors')} ({rows.length})
                  </option>
                  {names.map((name) => (
                    <option key={name} value={name}>
                      {name} ({counts.get(name) || 0})
                    </option>
                  ))}
                </select>
              </label>
              <label>
                {chinese ? '开课学期' : 'Term'}
                <select
                  aria-label={t('Term')}
                  value={term}
                  onChange={(e) => setTerm(e.target.value)}
                >
                  <option value="">{chinese ? '全部学期' : 'All terms'}</option>
                  {terms.map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </select>
              </label>
              {!searching && (
                <label>
                  {chinese ? '排序方式' : 'Sort by'}
                  <select
                    aria-label={t('Sort reviews by')}
                    value={sort}
                    onChange={(e) => setSort(e.target.value)}
                  >
                    <option value="term">{t('Term')}</option>
                    <option value="professor">{t('Professor')}</option>
                    <option value="hard">
                      {chinese
                        ? '课程难度（从高到低）'
                        : 'Difficulty (high to low)'}
                    </option>
                    <option value="easy">
                      {chinese
                        ? '课程难度（从低到高）'
                        : 'Difficulty (low to high)'}
                    </option>
                  </select>
                </label>
              )}
              <button
                type="button"
                aria-expanded={chart}
                onClick={() => setChart(!chart)}
              >
                {chart
                  ? chinese
                    ? '隐藏图表'
                    : 'Hide graph'
                  : chinese
                  ? '显示图表'
                  : 'Show graph'}
                <ChevronsDown size={17} />
              </button>
            </div>
            {chart && (
              <div className="ar-chart">
                <strong>{byTerm}</strong>
                {histogram.map(({ label, count }) => (
                  <div key={label}>
                    <span>{label}</span>
                    <i style={{ width: (count / max) * 100 + '%' }} />
                    {count}
                  </div>
                ))}
                {!histogram.length &&
                  (chinese ? '暂无学期数据' : 'No term data')}
              </div>
            )}
            {(kind || teacher || term || searching) && (
              <div className="ar-chips">
                {chinese ? '筛选条件' : 'Filters'}
                {kind && (
                  <button onClick={() => setKind('')}>
                    {kind === 'up' ? positive : negative} ×
                  </button>
                )}
                {teacher && (
                  <button onClick={() => setTeacher('')}>{teacher} ×</button>
                )}
                {term && <button onClick={() => setTerm('')}>{term} ×</button>}
                {searching && (
                  <Link
                    to={
                      '/course/' +
                      id +
                      '?' +
                      new URLSearchParams({ teacher, term })
                    }
                  >
                    {query || t('Search')} ×
                  </Link>
                )}
                <button
                  onClick={() => {
                    setKind('');
                    setTeacher('');
                    setTerm('');
                    history.push('/course/' + id);
                  }}
                >
                  {t('All reviews')}
                </button>
              </div>
            )}
            {(!searching || results.data) && (
              <div className="ar-result" aria-live="polite">
                {chinese ? '正在显示与上方筛选条件匹配的' : 'Showing'}{' '}
                <b>{visible.length}</b>{' '}
                {chinese ? '篇评价' : 'reviews matching the filters above'}{' '}
                {visible.length > 0 && <>({verdict(visible)})</>}
              </div>
            )}
          </>
        )}
      </section>
      {signed &&
        (searching && !results.data ? (
          results.error || t('Searching…')
        ) : (
          <Reviews
            rows={visible}
            reload={searching ? results.reload : reload}
          />
        ))}
    </div>
  );
  return (
    <CoursePageWrapper className="atlas-course-page">
      <CourseInfoHeaderWrapper>
        <CourseCodeAndNameSection
          className="subject-banner"
          data-art={subjectArt(c.course_code)}
        >
          <CourseCodeAndStar>
            <CourseCode ratingBoxWidth={0}>
              {formatCourseCode(c.course_code)}
            </CourseCode>
          </CourseCodeAndStar>
          <CourseNameWrapper>
            <CourseName ratingBoxWidth={0}>{c.course_title}</CourseName>
          </CourseNameWrapper>
        </CourseCodeAndNameSection>
        {c.description?.trim() && (
          <CourseDescriptionSection>
            <Description ratingBoxWidth={0}>{c.description}</Description>
          </CourseDescriptionSection>
        )}
      </CourseInfoHeaderWrapper>
      <ColumnWrapper>
        <Column1>
          <TabContainer
            className="atlas-course-tabs"
            contentPadding="16px 0 0"
            tabList={[
              {
                title: (
                  <>
                    <MessageSquare size={16} aria-hidden="true" />
                    {t('Reviews')}
                  </>
                ),
                render: reviews,
                onClick: () => {},
              },
              {
                title: (
                  <>
                    <Calendar size={16} aria-hidden="true" />
                    {t('Schedule')}
                  </>
                ),
                render: schedule,
                onClick: () => {},
              },
              {
                title: (
                  <>
                    <FileText size={16} aria-hidden="true" />
                    {t('Syllabi')}
                  </>
                ),
                render: () => (
                  <Syllabi
                    path={path}
                    signed={signed && !preview}
                    staff={staff}
                  />
                ),
                onClick: () => {},
              },
            ]}
          />
        </Column1>
        <Column2>
          <div className="grid gap-lg">
            {signed && <Ratings course={c} reload={reload} />}
            <aside className={panel}>
              <strong>{t('Instructors · Reviews')}</strong>
              {c.professors_and_review_count?.map(([name, n]) => {
                const prof = catalog?.professors.find((p) => p.name === name);
                return (
                  <p className="flex justify-between" key={name}>
                    {prof ? (
                      <ProfName to={'/professor/' + prof.id}>{name}</ProfName>
                    ) : (
                      name
                    )}
                    <strong>{n}</strong>
                  </p>
                );
              })}
            </aside>
          </div>
        </Column2>
      </ColumnWrapper>
    </CoursePageWrapper>
  );
}
