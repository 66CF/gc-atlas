import React from 'react';
import styled from 'styled-components';

import { AuroraBackground } from 'components/ui/aurora-background';
import { PageContent } from 'constants/Mixins';
import { chinese } from 'utils/locale';

import { useDarkScheme } from './AuroraLanding';

const Banner = styled.div`
  margin-bottom: 32px;
  mask-image: linear-gradient(black calc(100% - 16px), transparent);

  .explore-aurora {
    min-height: 112px;
    background-color: #eff6ff;
    color: #10284a;

    &::after {
      content: '';
      position: absolute;
      inset: auto 0 0;
      height: 56px;
      pointer-events: none;
      background: linear-gradient(
        to bottom,
        transparent,
        ${({ theme }) => theme.light1}
      );
    }
  }
  &.dark .explore-aurora {
    background-color: #091b34;
    color: #f5f9ff;
  }
  .after\\:animate-aurora {
    opacity: 0.36;
    &::after {
      animation-duration: 90s;
      @media (prefers-reduced-motion: reduce) {
        animation: none;
      }
    }
  }
`;

const Content = styled.div`
  ${PageContent}
  position: relative;
  z-index: 1;
  padding-block: 18px;
  overflow-wrap: anywhere;
  h1 {
    font-size: clamp(24px, 3vw, 30px);
    line-height: 1.25;
    margin: 0;
  }
  p {
    margin: 7px 0 0;
    font-size: 14px;
    line-height: 1.5;
    opacity: 0.8;
  }
  @media (max-width: ${({ theme }) => theme.breakpoints.tablet - 1}px) {
    padding-inline: 16px;
  }
`;

export default function ExploreBanner({
  title,
  courses,
  professors,
  reviews,
}: {
  title: string;
  courses: number;
  professors: number;
  reviews: number;
}) {
  const dark = useDarkScheme();
  return (
    <Banner className={dark ? 'dark' : undefined}>
      <AuroraBackground className="explore-aurora h-auto">
        <Content>
          <h1>{title}</h1>
          <p>
            {chinese
              ? `${courses} 门课程 · ${professors} 位教师 · ${reviews} 条评价`
              : `${courses} courses · ${professors} professors · ${reviews} reviews`}
          </p>
        </Content>
      </AuroraBackground>
    </Banner>
  );
}
