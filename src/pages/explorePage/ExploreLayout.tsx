import React, { ReactNode } from 'react';

import {
  Column1,
  Column2,
  ColumnWrapper,
  ExploreHeaderText,
  ExploreHeaderWrapper,
  ExplorePageWrapper,
} from './styles/ExplorePage';

export default function ExploreLayout({
  className,
  title,
  results,
  filters,
}: {
  className?: string;
  title?: ReactNode;
  results: ReactNode;
  filters: ReactNode;
}) {
  return (
    <ExplorePageWrapper
      className={className}
      style={title ? undefined : { paddingTop: 24 }}
    >
      {title && (
        <ExploreHeaderWrapper>
          <ExploreHeaderText>{title}</ExploreHeaderText>
        </ExploreHeaderWrapper>
      )}
      <ColumnWrapper>
        <Column1>{results}</Column1>
        <Column2>{filters}</Column2>
      </ColumnWrapper>
    </ExplorePageWrapper>
  );
}
