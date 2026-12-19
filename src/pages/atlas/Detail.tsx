import React, { useState } from 'react';
import { MessageSquare, Star } from 'react-feather';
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
import { Catalog, Course, field, panel, score } from './catalog';
import { preview } from './demo';
import { subjectArt } from './subject';
import Syllabi, { Content } from './Syllabi';

import './reviews.css';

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

function Editor({ course, reload }: { course: Info; reload: () => void }) {
  const { run, error, busy } = useAction();
  const [text, setText] = useState('');
  const mine = useData<Review[]>(
    course.can_write_review
      ? ''
      : 'courses/' + course.id + '/reviews/?author=me',
  );
  return (
    <section className={panel}>
      {course.can_write_review ? (
        <details>
          <summary className="cursor-pointer font-semibold text-primary">
            {t('Write a review')}
          </summary>
          <form
            className="mt-md grid gap-md"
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
            <label>
              {t('Term')}
              <input
                className={field}
                name="term"
                required
                pattern="[0-9]{2}([Ss][PpUu]|[Ff][Aa])"
                placeholder="26FA"
              />
            </label>
            <label>
              {t('Professor')}
              <input
                required
                className={field}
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
            <label>
              {t('Review · Markdown supported')}
              <textarea
                className={field}
                required
                minLength={30}
                rows={6}
                placeholder={t('At least 30 characters')}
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
            <Button disabled={preview || busy}>{t('Post review')}</Button>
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
                {chinese ? '这篇评测是否有价值？' : 'Was this review helpful?'}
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
                        ? `${count} 人觉得这篇评测${i ? '没有' : '有'}价值`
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
  const [sort, setSort] = useState('term');
  const path = 'courses/' + id + '/';
  const {
    data: c,
    error,
    reload: refetch,
  } = useData<Info>(path + '?review_sort_by=' + sort);
  const results = useData<Review[]>(
    signed && searching ? path + 'reviews/?q=' + encodeURIComponent(query) : '',
  );
  if (!c) return <p>{error || t('Loading course…')}</p>;
  const reload = () => {
    refetch();
    refresh();
  };
  const schedule = () => (
    <div>
      {' '}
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
  const visible = teacher ? rows.filter((r) => r.professor === teacher) : rows;
  const reviews = () => (
    <div className="grid min-w-0 gap-md">
      <div className="flex flex-wrap items-center justify-between gap-md">
        <h2>
          {searching
            ? visible.length +
              (chinese ? ' 条结果，关键词为“' : ' results for “') +
              query +
              '”'
            : (signed ? visible.length : c.review_count) +
              (chinese ? ' 条评价' : ' reviews')}
        </h2>
        {signed && (
          <form
            className="flex min-w-0 gap-sm"
            onSubmit={(e) => {
              e.preventDefault();
              const params = new URLSearchParams({
                q: String(new FormData(e.currentTarget).get('q') || ''),
              });
              if (teacher) params.set('teacher', teacher);
              history.push(
                '/course/' + id + '/review_search?' + params.toString(),
              );
            }}
          >
            <input
              className={field + ' min-w-0'}
              name="q"
              aria-label={t('Search reviews')}
              defaultValue={query}
              placeholder={t('Professor or keyword')}
            />
            <Button>{t('Search')}</Button>
          </form>
        )}
      </div>
      {!signed ? (
        <Link to="/login">
          {t('Sign in to read reviews and rate this course')}
        </Link>
      ) : (
        <>
          {searching && <Link to={'/course/' + id}>{t('All reviews')}</Link>}
          <div className="flex flex-wrap items-center gap-md">
            <label className="min-w-0">
              {t('Professor')}{' '}
              <select
                className={field + ' max-w-full'}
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
            {!searching && (
              <label>
                {t('Sort reviews by')}{' '}
                <select
                  className={field + ' max-w-xs'}
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                >
                  <option value="term">{t('Term')}</option>
                  <option value="professor">{t('Professor')}</option>
                </select>
              </label>
            )}
          </div>
          {searching && !results.data ? (
            results.error || t('Searching…')
          ) : (
            <Reviews
              rows={visible}
              reload={searching ? results.reload : reload}
            />
          )}
        </>
      )}
      {!preview && signed && !searching && (
        <Editor course={c} reload={reload} />
      )}
    </div>
  );
  return (
    <CoursePageWrapper>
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
            tabList={[
              { title: t('Reviews'), render: reviews, onClick: () => {} },
              { title: t('Schedule'), render: schedule, onClick: () => {} },
              {
                title: t('Syllabi'),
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
