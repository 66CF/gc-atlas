import React from 'react';
import { useTheme } from 'styled-components';

import DiscreteSlider from 'components/input/DiscreteSlider';
import { chinese } from 'utils/locale';

import {
  NumRatingsText,
  NumRatingsWrapper,
  SearchFilterText,
} from './styles/SearchFilter';

export const RATING_MULTIPLES = [
  0, 1, 5, 10, 20, 50, 75, 100, 200, 500,
] as const;

type Props = {
  label?: string;
  currentIndex: number;
  setSlider: (val: number) => void;
};

const RatingSlider = ({
  label = 'ratings',
  currentIndex,
  setSlider,
}: Props) => {
  const theme = useTheme();

  return (
    <>
      <NumRatingsWrapper>
        <SearchFilterText>
          {chinese ? '最少评价数' : <>Min # of {label}</>}
        </SearchFilterText>
        <NumRatingsText>
          &ge; {RATING_MULTIPLES[currentIndex]}{' '}
          {chinese
            ? '条评价'
            : RATING_MULTIPLES[currentIndex] === 1
            ? label.slice(0, -1)
            : label}
        </NumRatingsText>
      </NumRatingsWrapper>
      <DiscreteSlider
        numNodes={RATING_MULTIPLES.length}
        currentNode={currentIndex}
        color={theme.primary}
        onUpdate={(values) => setSlider(values[0])}
        showTicks={false}
        fullWidthMobile
      />
    </>
  );
};

export default RatingSlider;
