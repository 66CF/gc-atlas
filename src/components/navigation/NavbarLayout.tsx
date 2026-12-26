import React, { ReactNode, useEffect, useState } from 'react';

import { NAVBAR_HEIGHT } from 'constants/PageConstants';

import {
  NavbarContent,
  NavbarPlaceholder,
  NavbarWrapper,
} from './styles/Navbar';

export default function NavbarLayout({
  autoHide = false,
  compact = false,
  logo,
  search,
  profile,
}: {
  autoHide?: boolean;
  compact?: boolean;
  logo: ReactNode;
  search: ReactNode;
  profile: ReactNode;
}) {
  const height = compact ? 60 : NAVBAR_HEIGHT;
  const [collapsed, setCollapsed] = useState(false);
  useEffect(() => {
    if (!autoHide) {
      setCollapsed(false);
      return;
    }
    let anchor = window.scrollY;
    const onScroll = () => {
      const y = Math.max(0, window.scrollY);
      if (y > height && Math.abs(y - anchor) < 8) return;
      setCollapsed(y > height && y > anchor);
      anchor = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [autoHide, height]);

  return (
    <>
      <NavbarWrapper
        $height={height}
        data-compact={compact || undefined}
        data-auto-hide={autoHide || undefined}
        data-collapsed={(autoHide && collapsed) || undefined}
      >
        <NavbarContent>
          {logo}
          {search}
          {profile}
        </NavbarContent>
      </NavbarWrapper>
      <NavbarPlaceholder $height={height} />
    </>
  );
}
