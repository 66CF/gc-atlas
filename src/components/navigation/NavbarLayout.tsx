import React, { ReactNode } from 'react';

import {
  NavbarContent,
  NavbarPlaceholder,
  NavbarWrapper,
} from './styles/Navbar';

export default function NavbarLayout({
  logo,
  search,
  profile,
}: {
  logo: ReactNode;
  search: ReactNode;
  profile: ReactNode;
}) {
  return (
    <>
      <NavbarWrapper>
        <NavbarContent>
          {logo}
          {search}
          {profile}
        </NavbarContent>
      </NavbarWrapper>
      <NavbarPlaceholder />
    </>
  );
}
