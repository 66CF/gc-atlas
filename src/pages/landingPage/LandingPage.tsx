import React from 'react';
import { useSelector } from 'react-redux';
import { useHistory } from 'react-router-dom';
import { PROFILE_PAGE_ROUTE, WELCOME_PAGE_ROUTE } from 'Routes';

import AuthForm from 'components/auth/AuthForm';
import ProfileDropdown from 'components/navigation/ProfileDropdown';
import { getIsBrowserDesktop, RootState } from 'data/reducers/RootReducer';

import { AuthContent } from './styles/LandingPage';
import LandingLayout from './LandingLayout';

const LandingPage = () => {
  const history = useHistory();
  const isLoggedIn = useSelector((state: RootState) => state.auth.loggedIn);
  const isDesktop = useSelector(getIsBrowserDesktop);

  return (
    <LandingLayout
      brand="UW Flow"
      profile={(isLoggedIn || !isDesktop) && <ProfileDropdown />}
      title="Explore thousands of course and professor reviews from UW students"
      subtitle="Plan your courses • Read course and professor reviews • Export
              your schedule"
      auth={
        isDesktop &&
        !isLoggedIn && (
          <AuthContent>
            <AuthForm
              margin="auto 0"
              onLoginComplete={() => history.push(PROFILE_PAGE_ROUTE)}
              onSignupComplete={() =>
                history.push(WELCOME_PAGE_ROUTE, {
                  prevPage: PROFILE_PAGE_ROUTE,
                })
              }
            />
          </AuthContent>
        )
      }
    />
  );
};

export default LandingPage;
