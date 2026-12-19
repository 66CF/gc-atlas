import React, { ReactNode, useSyncExternalStore } from 'react';
import styled from 'styled-components';

import { Wrapper as AuthCard } from 'components/auth/styles/AuthForm';
import { ProfileText } from 'components/navigation/styles/ProfileDropdown';
import { SearchBarWrapper } from 'components/navigation/styles/SearchBar';
import { AuroraBackground } from 'components/ui/aurora-background';
import {
  BackgroundImage,
  LandingPageWrapper,
  LogoText,
  SubtitleText,
  TitleSearchBarWrapper,
  TitleText,
} from 'pages/landingPage/styles/LandingPage';

const scheme = window.matchMedia('(prefers-color-scheme: dark)');
function subscribe(update: () => void) {
  scheme.addEventListener('change', update);
  return () => scheme.removeEventListener('change', update);
}

export function useDarkScheme() {
  return useSyncExternalStore(subscribe, () => scheme.matches);
}

const Landing = styled.div`
  ${LandingPageWrapper}, ${BackgroundImage} {
    background: transparent;
  }

  ${LogoText}, ${TitleText}, ${ProfileText} {
    color: #10284a;
    @media (prefers-color-scheme: dark) {
      color: #f5f9ff;
    }
  }

  ${SearchBarWrapper}, ${AuthCard} {
    box-shadow: 5px 8px 14px -5px rgba(15, 36, 70, 0.22);
    @media (prefers-color-scheme: dark) {
      box-shadow: 5px 8px 14px -5px rgba(0, 0, 0, 0.38);
    }
  }

  ${SearchBarWrapper} input::placeholder {
    color: var(--atlas-muted, #64748b);
    opacity: 1;
  }

  ${SubtitleText} {
    text-align: center;
    font-style: normal;

    a {
      color: var(--atlas-secondary, #425b7a);
      font-weight: 500;
      text-decoration: none;
      text-underline-offset: 4px;

      &:hover,
      &:focus-visible {
        color: var(--atlas-link, #0052cc);
        text-decoration: underline;
      }
    }
  }

  ${TitleSearchBarWrapper} {
    width: min(560px, calc(100vw - 64px));
    min-width: 0;
  }

  ${TitleText} {
    text-wrap: balance;
  }

  @media (prefers-reduced-motion: reduce) {
    .after\\:animate-aurora::after {
      animation: none;
    }
  }
`;

export function AuroraLanding({ children }: { children: ReactNode }) {
  const dark = useDarkScheme();
  return (
    <Landing className={dark ? 'dark' : undefined}>
      <AuroraBackground className="h-auto min-h-screen dark:text-white">
        {children}
      </AuroraBackground>
    </Landing>
  );
}
