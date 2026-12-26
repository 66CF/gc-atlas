import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Lock } from 'react-feather';
import { Link, useHistory, useLocation } from 'react-router-dom';
import queryString from 'query-string';

import Table, {
  ColumnOverride,
  TableStateOverride,
} from 'components/display/Table';
import { SEARCH_RESULTS_PER_PAGE } from 'constants/Search';
import ExploreLayout from 'pages/explorePage/ExploreLayout';
import ExploreTabs from 'pages/explorePage/ExploreTabs';
import {
  filterStateToUrlQuery,
  urlQueryToFilterState,
} from 'pages/explorePage/filters';
import { RATING_MULTIPLES } from 'pages/explorePage/RatingSlider';
import { CourseCode, ProfName } from 'pages/explorePage/styles/ExplorePage';
import { SearchResultsContent } from 'pages/explorePage/styles/SearchResults';
import { t } from 'utils/locale';
import { formatCourseCode } from 'utils/Misc';

import {
  Catalog,
  Entry,
  normalize,
  Professor,
  score,
  termLabel,
} from './catalog';
import Filters from './Filters';
import { subjectArt } from './subject';

import './courses.css';

const columns: ColumnOverride[] = [
  {
    Header: t('Course code'),
    accessor: 'course_code',
    minWidth: 142,
    style: { whiteSpace: 'nowrap' },
    Cell: ({ cell, row }) => (
      <CourseCode to={'/course/' + (row.original as Entry).id}>
        {formatCourseCode(cell.value)}
      </CourseCode>
    ),
  },
  { Header: t('Course name'), accessor: 'course_title', minWidth: 160 },
  {
    Header: t('Reviews'),
    accessor: 'review_count',
    align: 'right',
    minWidth: 82,
  },
  {
    Header: t('Quality'),
    accessor: 'quality_score',
    align: 'right',
    minWidth: 80,
    Cell: ({ cell }) =>
      cell.value === undefined ? (
        <Link to="/login" aria-label={t('Log in for quality scores')}>
          <Lock size={15} className="text-dark3" />
        </Link>
      ) : (
        <>{score(cell.value)}</>
      ),
  },
  {
    Header: t('Difficulty'),
    accessor: 'difficulty_score',
    align: 'right',
    minWidth: 96,
    Cell: ({ cell }) =>
      cell.value === undefined ? (
        <Link to="/login" aria-label={t('Log in for difficulty scores')}>
          <Lock size={15} className="text-dark3" />
        </Link>
      ) : (
        <>{score(cell.value)}</>
      ),
  },
];
const profColumns: ColumnOverride[] = [
  {
    Header: t('Professor name'),
    accessor: 'name',
    Cell: ({ row, cell }) => (
      <ProfName to={'/professor/' + (row.original as Professor).id}>
        {cell.value}
      </ProfName>
    ),
  },
  { Header: t('Courses'), accessor: 'count', align: 'right', minWidth: 100 },
  {
    Header: t('Reviews'),
    accessor: 'review_count',
    align: 'right',
    minWidth: 100,
  },
];
const threshold = (index: number) => RATING_MULTIPLES[index] || 0;
const all = 'all courses';
function initial(search: string) {
  const filters = urlQueryToFilterState(search);
  const params = new URLSearchParams(search);
  if (params.get('t') === 'p') filters.exploreTab = 1;
  if (!filters.sortBy && params.has('sort_by'))
    filters.sortBy =
      (params.get('sort_order') === 'asc' ? '-' : '') + params.get('sort_by');
  return filters;
}
type Row = Entry | (Professor & { count: number });
function sorted(rows: Row[], sort: string) {
  const key = sort.replace(/^-/, '') || 'review_count';
  function value(row: Row) {
    if (key === 'review_count') return row.review_count;
    if ('course_code' in row) {
      if (
        key === 'course_title' ||
        key === 'course_code' ||
        key === 'difficulty_score' ||
        key === 'quality_score'
      )
        return row[key];
    } else if (key === 'name' || key === 'count') return row[key];
    return undefined;
  }
  const direction = sort.startsWith('-') ? -1 : 1;
  return [...rows].sort((a, b) => {
    const left = value(a),
      right = value(b);
    if (typeof left === 'string' && typeof right === 'string')
      return left.localeCompare(right) * direction;
    return ((Number(right) || 0) - (Number(left) || 0)) * direction;
  });
}

// History entries can share a URL but have different loaded pages and offsets.
const positions = new Map<
  string,
  { limit: number; top: number; left: number }
>();

export function CourseTable({
  rows,
  prof = false,
  sort = '',
  positionKey,
  onSort,
}: {
  rows: Row[];
  prof?: boolean;
  sort?: string;
  positionKey?: string;
  onSort?: (value: string) => void;
}) {
  const content = useRef<HTMLDivElement>(null);
  const [saved] = useState(() =>
    positionKey ? positions.get(positionKey) : undefined,
  );
  const [limit, setLimit] = useState(saved?.limit ?? SEARCH_RESULTS_PER_PAGE);

  useLayoutEffect(() => {
    if (!positionKey) return;
    const container = content.current;
    return () => {
      positions.set(positionKey, {
        limit,
        top: window.scrollY,
        left: container?.scrollLeft || 0,
      });
    };
  }, [positionKey, limit]);

  const remember = !!positionKey;
  useLayoutEffect(() => {
    if (!remember) return;
    if (content.current) content.current.scrollLeft = saved?.left ?? 0;
    // Bypass the global smooth scroll before the restored rows are painted.
    window.scrollTo({
      top: saved?.top ?? 0,
      left: 0,
      behavior: 'instant' as ScrollBehavior,
    });
  }, [remember, saved]);

  const active = sort || 'review_count';
  return (
    <SearchResultsContent ref={content}>
      <Table
        key={active}
        getRowProps={
          prof
            ? undefined
            : ({ original }) => ({
                className: 'subject-row',
                'data-art': subjectArt((original as Entry).course_code),
              })
        }
        columns={prof ? profColumns : columns}
        cellPadding="16px 0"
        sortable={!!onSort}
        manualSortBy
        showNoResults
        initialState={{
          sortBy: onSort
            ? [{ id: active.replace(/^-/, ''), desc: active.startsWith('-') }]
            : [],
        }}
        setTableState={(state: TableStateOverride) => {
          const selected = state.sortBy?.[0];
          const next = selected
            ? (selected.desc ? '-' : '') + selected.id
            : 'review_count';
          if (onSort && next !== active) {
            setLimit(SEARCH_RESULTS_PER_PAGE);
            onSort(next === 'review_count' ? '' : next);
          }
        }}
        data={sorted(rows, sort).slice(0, limit)}
        doneFetching={limit >= rows.length}
        fetchMore={() => setLimit((n) => n + 50)}
      />
    </SearchResultsContent>
  );
}

export default function Courses({
  catalog,
  signed,
}: {
  catalog: Catalog;
  signed: boolean;
}) {
  const { pathname, search, key } = useLocation();
  const history = useHistory();
  const params = new URLSearchParams(search);
  const q = params.get('q') || params.get('code') || '';
  const [filters, setFilters] = useState(() => initial(search));
  const [department, setDepartment] = useState(params.get('department') || '');
  const [quality, setQuality] = useState(
    Number(params.get('min_quality')) || 0,
  );
  const [difficulty, setDifficulty] = useState(
    Number(params.get('min_difficulty')) || 0,
  );
  const {
    courses,
    professors,
    current_term: current,
    next_term: next,
  } = catalog;
  const prof = filters.exploreTab === 1;
  useEffect(() => {
    const timer = setTimeout(() => {
      const query = queryString.stringify(
        {
          ...filterStateToUrlQuery(filters),
          q: q || null,
          c: params.get('c'),
          department: department || null,
          min_quality: quality || null,
          min_difficulty: difficulty || null,
        },
        { skipNull: true, arrayFormat: 'comma' },
      );
      if (
        history.location.pathname === pathname &&
        query !== history.location.search.slice(1)
      )
        history.replace({ pathname, search: query });
    }, 150);
    return () => clearTimeout(timer);
  }, [filters, department, quality, difficulty, pathname, q, history, search]);
  const codes = [all, ...courses.map((c) => c.course_code)];
  const departments = [
    t('All subjects'),
    ...Array.from(new Set(courses.map((c) => c.department))).sort(),
  ];
  const term = normalize(q);
  const matches = (value: string) => normalize(value).includes(term);
  const filtered = courses.filter((c) => {
    const level = Math.min(5, Number(c.course_code.match(/\d/)?.[0]) || 1);
    return (
      filters.courseCodes[level - 1] &&
      c.review_count >= threshold(filters.numCourseRatings) &&
      (!filters.currentTerm || c.terms.includes(current)) &&
      (!filters.nextTerm || c.terms.includes(next)) &&
      (!department || c.department === department) &&
      (!signed ||
        ((c.quality_score || 0) >= quality &&
          (c.difficulty_score || 0) >= difficulty)) &&
      (params.has('c')
        ? normalize(c.department) === term
        : matches(c.course_code) ||
          matches(c.course_title) ||
          c.instructors.some(matches))
    );
  });
  const teachers = professors
    .filter(
      (p) =>
        p.review_count >= threshold(filters.numProfRatings) &&
        (!filters.courseTaught ||
          p.courses.includes(codes[filters.courseTaught])) &&
        (matches(p.name) || p.courses.some(matches)),
    )
    .map((p) => ({ ...p, count: p.courses.length }));
  const results = () => (
    <CourseTable
      key={String(prof)}
      positionKey={key || pathname + search}
      rows={prof ? teachers : filtered}
      prof={prof}
      sort={filters.sortBy}
      onSort={(sortBy) => setFilters((prev) => ({ ...prev, sortBy }))}
    />
  );
  const reset = () => {
    if (prof) {
      setFilters({ ...filters, courseTaught: 0, numProfRatings: 0 });
      return;
    }
    setFilters({
      ...initial(''),
      courseTaught: filters.courseTaught,
      numProfRatings: filters.numProfRatings,
      exploreTab: filters.exploreTab,
      sortBy: filters.sortBy,
    });
    setDepartment('');
    setQuality(0);
    setDifficulty(0);
  };
  return (
    <ExploreLayout
      className="atlas-courses"
      results={
        <ExploreTabs
          courses={filtered.length}
          profs={teachers.length}
          exploreTab={filters.exploreTab}
          results={results}
          setExploreTab={(exploreTab) =>
            setFilters((prev) => ({ ...prev, exploreTab, sortBy: '' }))
          }
        />
      }
      filters={
        <Filters
          state={filters}
          update={setFilters}
          reset={reset}
          codes={codes}
          departments={departments}
          department={department}
          setDepartment={setDepartment}
          terms={[termLabel(current), termLabel(next)]}
          ratings={
            signed
              ? [
                  [t('Quality'), quality, setQuality],
                  [t('Difficulty'), difficulty, setDifficulty],
                ]
              : []
          }
        />
      }
    />
  );
}
