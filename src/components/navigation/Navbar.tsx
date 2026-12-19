import React from 'react';
import { useSelector } from 'react-redux';
import { useTheme } from 'styled-components';

import { RootState } from 'data/reducers/RootReducer';

import FlowLogo from './FlowLogo';
import NavbarLayout from './NavbarLayout';
import ProfileDropdown from './ProfileDropdown';
import SearchBar from './SearchBar';

const Navbar = () => {
  const width = useSelector((state: RootState) => state.browser.width);
  const theme = useTheme();

  return (
    <NavbarLayout
      logo={width >= theme.breakpoints.mobileLarge && <FlowLogo />}
      search={<SearchBar maximizeWidth />}
      profile={<ProfileDropdown />}
    />
  );
};

export default Navbar;
