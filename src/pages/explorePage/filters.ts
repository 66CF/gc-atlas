import queryString from 'query-string';

import { SearchFilterState } from 'types/Common';

export const NUM_COURSE_CODE_FILTERS = 5;

// Single source of truth for the URL query param name behind each filter.
// Serializing and reading back through the SAME names is what keeps filters
// alive across browser navigation (e.g. /explore -> /course/xyz -> back).
const FILTER_PARAM = {
  excludedCourses: 'exclude',
  minCourseRatings: 'minCourseRatings',
  minProfRatings: 'minProfRatings',
  courseTaught: 'courseTaught',
  currentTerm: 'currentTerm',
  nextTerm: 'nextTerm',
  hasRoomAvailable: 'hasRoomAvailable',
  hasOnlineCourse: 'hasOnlineCourse',
  sortBy: 'sortBy',
  exploreTab: 'tab',
};

// SearchFilterState -> plain object ready for queryString.stringify.
// Falsy filters become null so `skipNull` drops them and the URL stays clean.
export const filterStateToUrlQuery = (sf: SearchFilterState) => {
  const excludedCourses = sf.courseCodes
    .map((isIncluded, index) => (isIncluded ? -1 : index))
    .filter((index) => index >= 0);

  return {
    [FILTER_PARAM.excludedCourses]:
      excludedCourses.length > 0 ? excludedCourses : null,
    [FILTER_PARAM.minCourseRatings]: sf.numCourseRatings || null,
    [FILTER_PARAM.minProfRatings]: sf.numProfRatings || null,
    [FILTER_PARAM.courseTaught]: sf.courseTaught || null,
    [FILTER_PARAM.currentTerm]: sf.currentTerm || null,
    [FILTER_PARAM.nextTerm]: sf.nextTerm || null,
    [FILTER_PARAM.hasRoomAvailable]: sf.hasRoomAvailable || null,
    [FILTER_PARAM.hasOnlineCourse]: sf.hasOnlineSection || null,
    [FILTER_PARAM.sortBy]: sf.sortBy || null,
    [FILTER_PARAM.exploreTab]: sf.exploreTab === 1 ? 'prof' : null,
  };
};

// location.search -> SearchFilterState. Inverse of filterStateToUrlQuery.
export const urlQueryToFilterState = (search: string): SearchFilterState => {
  const pq = queryString.parse(search, { arrayFormat: 'comma' });

  // query-string gives a string for one value and an array for many, so
  // normalize to an array before reading the excluded course indices.
  const rawExcluded = pq[FILTER_PARAM.excludedCourses] || [];
  const courseCodes = Array(NUM_COURSE_CODE_FILTERS).fill(true);
  ([] as string[]).concat(rawExcluded).forEach((index) => {
    const level = Number(index);
    if (
      Number.isInteger(level) &&
      level >= 0 &&
      level < NUM_COURSE_CODE_FILTERS
    )
      courseCodes[level] = false;
  });

  const asNumber = (value: unknown) =>
    Math.max(0, parseInt(String(value), 10) || 0);
  const sort = pq[FILTER_PARAM.sortBy];

  return {
    courseCodes,
    numCourseRatings: asNumber(pq[FILTER_PARAM.minCourseRatings]),
    numProfRatings: asNumber(pq[FILTER_PARAM.minProfRatings]),
    courseTaught: asNumber(pq[FILTER_PARAM.courseTaught]),
    currentTerm: Boolean(pq[FILTER_PARAM.currentTerm]),
    nextTerm: Boolean(pq[FILTER_PARAM.nextTerm]),
    hasRoomAvailable: Boolean(pq[FILTER_PARAM.hasRoomAvailable]),
    hasOnlineSection: Boolean(pq[FILTER_PARAM.hasOnlineCourse]),
    sortBy: typeof sort === 'string' ? sort : '',
    exploreTab: pq[FILTER_PARAM.exploreTab] === 'prof' ? 1 : 0,
  };
};
