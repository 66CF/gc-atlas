import React, { useEffect, useLayoutEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import ReactModal from 'react-modal';
import {
  BrowserRouter,
  Link,
  Redirect,
  Route,
  Switch,
  useLocation,
  useParams,
} from 'react-router-dom';
import { ThemeProvider } from 'styled-components';

import Modal from 'components/modal/Modal';
import FlowLogo from 'components/navigation/FlowLogo';
import NavbarLayout from 'components/navigation/NavbarLayout';
import SearchBar from 'components/navigation/SearchBar';
import {
  ProfileDropdownWrapper,
  ProfileText,
} from 'components/navigation/styles/ProfileDropdown';
import LandingLayout from 'pages/landingPage/LandingLayout';
import { AuthContent } from 'pages/landingPage/styles/LandingPage';
import {
  ProfInfoHeaderWrapper,
  ProfName,
  ProfNameSection,
  ProfNameWrapper,
} from 'pages/profPage/styles/ProfInfoHeader';
import {
  Column1,
  Column2,
  ColumnWrapper,
  ProfPageWrapper,
} from 'pages/profPage/styles/ProfPage';
import { useSearchContext } from 'search/SearchProvider';
import { chinese, t } from 'utils/locale';

import { api, useAction, useData } from './api';
import { AuroraLanding } from './AuroraLanding';
import Auth from './Auth';
import { Catalog, normalize, panel } from './catalog';
import Courses, { CourseTable } from './Courses';
import { preview } from './demo';
import Detail from './Detail';
import Snowfall from './Snowfall';
import theme from './theme';

import 'index.css';
import './dark.css';

function ProfessorPage({ catalog }: { catalog: Catalog }) {
  const { id } = useParams<{ id: string }>();
  const prof = catalog.professors.find((p) => String(p.id) === id);
  if (!prof)
    return <Link to="/explore?tab=prof">{t('Browse professors')}</Link>;
  return (
    <ProfPageWrapper>
      <ProfInfoHeaderWrapper>
        <ProfNameSection>
          <ProfNameWrapper>
            <ProfName ratingBoxWidth={0}>{prof.name}</ProfName>
          </ProfNameWrapper>
        </ProfNameSection>
      </ProfInfoHeaderWrapper>
      <ColumnWrapper>
        <Column1>
          <section className={panel}>
            <h2 className="mt-0 font-anderson">{t('Courses taught')}</h2>
            <CourseTable
              rows={catalog.courses.filter((c) =>
                prof.courses.includes(c.course_code),
              )}
            />
          </section>
        </Column1>
        <Column2>
          <aside className={panel}>
            <strong>
              {prof.review_count} {chinese ? '条评价' : 'reviews'}
            </strong>
            <p>
              {prof.courses.length} {chinese ? '门课程' : 'courses'}
            </p>
            <Link to="/explore?tab=prof">{t('All professors')}</Link>
          </aside>
        </Column2>
      </ColumnWrapper>
    </ProfPageWrapper>
  );
}

function Atlas() {
  const { pathname, search } = useLocation();
  const home = pathname === '/';
  const [width, setWidth] = useState(window.innerWidth);
  const { data, error } = useData<{
    isAuthenticated: boolean;
    is_staff?: boolean;
  }>('user/status/');
  const signed = preview || !!data?.isAuthenticated;
  const catalog = useData<Catalog>('explore/');
  const { searchWorker } = useSearchContext();
  const logout = useAction();
  const [loginOpen, setLoginOpen] = useState(false);
  useEffect(() => setLoginOpen(false), [pathname]);
  useEffect(() => {
    const resize = () => setWidth(window.innerWidth);
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, []);
  useEffect(() => {
    if (!catalog.data) return;
    const { courses, professors } = catalog.data;
    searchWorker.postMessage({
      type: 'index',
      index: {
        courses: courses.map((c) => ({
          id: c.id,
          code: c.course_code,
          name: c.course_title,
          rating_count: c.review_count,
          profs: c.instructors,
        })),
        profs: professors.map((p) => ({
          id: p.id,
          code: String(p.id),
          name: p.name,
          courses: p.courses,
          rating_count: p.review_count,
        })),
      },
    });
  }, [catalog.data, searchWorker]);
  const params = new URLSearchParams(search);
  const query = params.get('q') || params.get('code') || '';
  const isList = pathname === '/explore' || pathname === '/courses';
  useEffect(() => {
    const previous = window.history.scrollRestoration;
    window.history.scrollRestoration = 'manual';
    return () => {
      window.history.scrollRestoration = previous;
    };
  }, []);
  useLayoutEffect(() => {
    if (!isList)
      window.scrollTo({
        top: 0,
        left: 0,
        behavior: 'instant' as ScrollBehavior,
      });
  }, [isList, pathname, query]);
  const profile = preview ? (
    <span className="text-sm font-semibold">
      {chinese ? '只读预览' : 'Read-only preview'}
    </span>
  ) : (
    <ProfileDropdownWrapper>
      <ProfileText isLanding={home}>
        {signed ? (
          <button
            className="cursor-pointer bg-transparent text-lg font-semibold text-inherit"
            disabled={logout.busy}
            onClick={() =>
              logout.run(async () => {
                await api('auth/logout/', {});
                window.location.assign('/');
              })
            }
          >
            {t('Log out')}
          </button>
        ) : (
          <button
            type="button"
            className="cursor-pointer bg-transparent p-0 text-lg font-semibold text-inherit"
            onClick={() => setLoginOpen(true)}
          >
            {t('Log in')}
          </button>
        )}
      </ProfileText>
    </ProfileDropdownWrapper>
  );
  const loading = catalog.error || t('Loading courses…');
  const desktop = width >= theme.breakpoints.tablet;
  return (
    <>
      {!home && (
        <NavbarLayout
          compact
          autoHide={isList || pathname.startsWith('/course/')}
          logo={
            width >= theme.breakpoints.mobileLarge && (
              <FlowLogo prefix="GC" name="Atlas" />
            )
          }
          search={<SearchBar key={pathname + query} maximizeWidth />}
          profile={profile}
        />
      )}
      {(error || logout.error || catalog.error) && (
        <div role="alert" className="bg-accent p-md text-center">
          {error || logout.error || catalog.error}{' '}
          <button onClick={() => window.location.reload()}>{t('Retry')}</button>
        </div>
      )}
      <Modal isOpen={loginOpen} onRequestClose={() => setLoginOpen(false)}>
        <Auth modal />
      </Modal>
      <Switch>
        <Route exact path="/">
          <AuroraLanding>
            <LandingLayout
              brand="GC Atlas"
              profile={(signed || !desktop) && profile}
              title={t('What will you take next?')}
              subtitle={
                <Link to="/explore" className="text-light4">
                  {t('Explore all courses →')}
                </Link>
              }
              auth={
                desktop &&
                !signed && (
                  <AuthContent>
                    <div className="w-full max-w-sm">
                      <Auth />
                    </div>
                  </AuthContent>
                )
              }
            />
          </AuroraLanding>
        </Route>
        <Route path={['/login', '/signup', '/reset', '/callback']}>
          <div className="mx-auto max-w-md p-md">
            {preview ? <Redirect to="/" /> : <Auth key={pathname} />}
          </div>
        </Route>
        <Route exact path={['/courses', '/explore']}>
          <Snowfall />
          {catalog.data ? (
            <Courses
              key={pathname + query + String(params.has('c'))}
              catalog={catalog.data}
              signed={signed}
            />
          ) : (
            loading
          )}
        </Route>
        <Route
          exact
          path={['/course/:id(\\d+)', '/course/:id(\\d+)/review_search']}
        >
          <Detail
            key={pathname + search + signed}
            signed={signed}
            staff={!!data?.is_staff}
            catalog={catalog.data}
            refresh={catalog.reload}
          />
        </Route>
        <Route
          exact
          path="/course/:code"
          render={({ match }) => {
            const course = catalog.data?.courses.find(
              (c) => normalize(c.course_code) === normalize(match.params.code),
            );
            return course ? (
              <Redirect to={'/course/' + course.id} />
            ) : catalog.data ? (
              <Link to="/explore">{t('Course not found · Browse all')}</Link>
            ) : (
              loading
            );
          }}
        />
        <Route path="/professor/:id">
          {catalog.data ? <ProfessorPage catalog={catalog.data} /> : loading}
        </Route>
        <Route>
          <Link to="/">{t('Page not found · Return home')}</Link>
        </Route>
      </Switch>
    </>
  );
}
ReactModal.setAppElement('#root');
const root = document.getElementById('root');
if (root)
  createRoot(root).render(
    <ThemeProvider theme={theme}>
      <BrowserRouter>
        <Atlas />
      </BrowserRouter>
    </ThemeProvider>,
  );
