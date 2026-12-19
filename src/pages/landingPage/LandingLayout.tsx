import React, { ReactNode } from 'react';

import SearchBar from 'components/navigation/SearchBar';

import {
  BackgroundImage,
  Column,
  LandingPageWrapper,
  LogoText,
  Nav,
  ProfileWrapper,
  SubtitleText,
  TitleSearchBarWrapper,
  TitleText,
} from './styles/LandingPage';

export default function LandingLayout({
  brand,
  profile,
  title,
  subtitle,
  auth,
}: {
  brand: ReactNode;
  profile: ReactNode;
  title: ReactNode;
  subtitle: ReactNode;
  auth: ReactNode;
}) {
  return (
    <LandingPageWrapper>
      <Nav>
        <LogoText>{brand}</LogoText>
        <ProfileWrapper>{profile}</ProfileWrapper>
      </Nav>
      <BackgroundImage>
        <Column>
          <TitleSearchBarWrapper>
            <TitleText>{title}</TitleText>
            <SearchBar isLanding />
            <SubtitleText>{subtitle}</SubtitleText>
          </TitleSearchBarWrapper>
          {auth}
        </Column>
      </BackgroundImage>
    </LandingPageWrapper>
  );
}
