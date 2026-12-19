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
  title,
  header,
  results,
  filters,
}: {
  title?: ReactNode;
  header?: ReactNode;
  results: ReactNode;
  filters: ReactNode;
}) {
  return (
    <ExplorePageWrapper>
      {header ?? (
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
