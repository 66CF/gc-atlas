import React, { useEffect, useMemo, useState } from 'react';
import { Helmet } from 'react-helmet';
import { useLocation } from 'react-router-dom';
import { useQuery } from '@apollo/client';
import {
  ExploreAllQuery,
  ExploreAllQueryVariables,
  ExploreQuery,
  ExploreQueryVariables,
} from 'generated/graphql';
import { debounce } from 'lodash';
import queryString from 'query-string';

import { SEO_DESCRIPTIONS } from 'constants/Messages';
import { MAX_SEARCH_TERMS } from 'constants/Search';
import {
  EXPLORE_ALL_QUERY,
  EXPLORE_QUERY,
} from 'graphql/queries/explore/Explore';
import { SearchFilterState } from 'types/Common';

import { EXPLORE_PAGE_ROUTE } from '../../Routes';

import { ExplorePageWrapper } from './styles/ExplorePage';
import ExploreLayout from './ExploreLayout';
import { filterStateToUrlQuery, urlQueryToFilterState } from './filters';
import SearchFilter from './SearchFilter';
import SearchResults from './SearchResults';

export { NUM_COURSE_CODE_FILTERS } from './filters';

type ExplorePageContentProps = {
  query: string;
  codeSearch: boolean;
  error: boolean;
  loading: boolean;
  data?: ExploreAllQuery | ExploreQuery;
};

const ExplorePageContent = ({
  query,
  codeSearch,
  data,
  error,
  loading,
}: ExplorePageContentProps) => {
  const location = useLocation();

  const [filterState, setFilterState] = useState<SearchFilterState>(
    urlQueryToFilterState(location.search),
  );

  const [profCourses, setProfCourses] = useState<string[]>(['all courses']);
  const { exploreTab } = filterState;
  const setExploreTab = (tab: number) => {
    setFilterState((prev) => ({ ...prev, exploreTab: tab }));
  };
  const exploreAll = query === '';

  useEffect(() => {
    if (data === undefined) {
      return;
    }

    const allProfs = exploreAll
      ? (data as ExploreAllQuery).prof_search_index
      : (data as ExploreQuery).search_profs;

    const seenCourses = new Set();
    const parsedProfCourses = allProfs
      .reduce((acc: string[], result) => {
        return acc.concat(
          (result.course_codes ?? [])
            .filter((code: string) => !seenCourses.has(code))
            .map((code: string) => {
              seenCourses.add(code);
              return code;
            }),
        );
      }, [])
      .sort((a, b) => a.localeCompare(b));

    setProfCourses(['all courses'].concat(parsedProfCourses));
  }, [data, exploreAll]);

  // Debounced URL sync. A slider drag fires setFilterState on every pointer
  // move (dozens per second on touch devices); writing window.history on each
  // one trips Safari's "100 replaceState calls / 10s" limit and throws a
  // SecurityError. Debouncing collapses a drag into a single trailing write
  // once the value settles, and the identity check skips no-op writes.
  const syncUrlToHistory = useMemo(
    () =>
      debounce((nextUrl: string) => {
        const currentUrl = `${window.location.pathname}${window.location.search}`;
        if (nextUrl !== currentUrl) {
          window.history.replaceState({}, '', nextUrl);
        }
      }, 150),
    [],
  );

  // Cancel any pending write on unmount so a trailing call can't fire after the
  // user has navigated to another route and overwrite that route's URL.
  useEffect(() => () => syncUrlToHistory.cancel(), [syncUrlToHistory]);

  useEffect(() => {
    const urlQuery = queryString.stringify(filterStateToUrlQuery(filterState), {
      arrayFormat: 'comma',
      skipNull: true,
    });

    syncUrlToHistory(
      urlQuery ? `${EXPLORE_PAGE_ROUTE}?${urlQuery}` : EXPLORE_PAGE_ROUTE,
    );
  }, [filterState, syncUrlToHistory]);

  return (
    <ExploreLayout
      title={
        codeSearch
          ? `Showing all ${query.toUpperCase()} courses and professors`
          : exploreAll
          ? `Showing all courses and professors`
          : `Showing results for "${query}"`
      }
      results={
        <SearchResults
          query={query}
          filterState={filterState}
          setFilterState={setFilterState}
          data={data}
          error={error}
          exploreTab={exploreTab}
          setExploreTab={setExploreTab}
          profCourses={profCourses}
          loading={loading}
          exploreAll={exploreAll}
        />
      }
      filters={
        <SearchFilter
          profCourses={profCourses}
          filterState={filterState}
          setFilterState={setFilterState}
          resetFilters={() => setFilterState(urlQueryToFilterState(''))}
          courseSearch={exploreTab === 0}
        />
      }
    />
  );
};

const processRawQuery = (query = '', codeOnly = false) => {
  if (query === '') {
    return '';
  }

  const queryTerms = query
    .toLowerCase()
    .replace('-', ' ')
    // remove all special characters for postgres ts_query
    .replace(/[`~!@#$%^&*()_|+\-=?;:'",.<>{}[\]\\/]/gi, '')
    .split(' ')
    .map((term) => term.trim())
    .filter((term) => term.length > 0)
    .slice(0, MAX_SEARCH_TERMS);

  return codeOnly ? query : queryTerms.map((term) => `${term}:*`).join(' & ');
};

const ExplorePage = () => {
  const location = useLocation();
  const { q, c: code } = queryString.parse(location.search);

  const query: string = (q as string) || '';
  const codeSearch = !!code;

  const processedQueryText = processRawQuery(query, codeSearch);
  const queryVariables =
    processedQueryText === ''
      ? {}
      : {
          query: processedQueryText,
          code_only: codeSearch,
        };

  const { data, error, loading } = useQuery<
    ExploreAllQuery | ExploreQuery,
    ExploreAllQueryVariables | ExploreQueryVariables
  >(processedQueryText === '' ? EXPLORE_ALL_QUERY : EXPLORE_QUERY, {
    variables: queryVariables,
    notifyOnNetworkStatusChange: true,
    fetchPolicy: !query || query === '' ? 'no-cache' : 'cache-and-network',
  });

  return (
    <ExplorePageWrapper>
      <Helmet>
        <title>Explore Courses - UW Flow</title>
        <meta name="description" content={SEO_DESCRIPTIONS.explore} />
        <meta property="og:title" content="Explore Courses - UW Flow" />
        <meta property="og:description" content={SEO_DESCRIPTIONS.explore} />
      </Helmet>
      <ExplorePageContent
        query={query || ''}
        codeSearch={codeSearch || false}
        data={data}
        error={!!error}
        loading={loading}
      />
    </ExplorePageWrapper>
  );
};

export default ExplorePage;
