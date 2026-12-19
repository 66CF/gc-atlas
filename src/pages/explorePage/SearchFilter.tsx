import React, { Dispatch, SetStateAction, useCallback, useEffect } from 'react';
import { X } from 'react-feather';
import { useTheme } from 'styled-components';

import DropdownList from 'components/input/DropdownList';
import MultiSelectButton from 'components/input/MultiSelectButton';
import RadioButton from 'components/input/RadioButton';
import { Button } from 'components/ui/button';
import { SearchFilterState, SearchFilterStateKey } from 'types/Common';
import { chinese, t } from 'utils/locale';
import {
  formatCourseCode,
  getCurrentTermCode,
  getNextTermCode,
  termCodeToDate,
} from 'utils/Misc';

import {
  BoldText,
  CourseFilterDropdown,
  HeaderButtonWrapper,
  RadioButtonWrapper,
  SearchFilterHeader,
  SearchFilterSection,
  SearchFilterText,
  SearchFilterWrapper,
} from './styles/SearchFilter';
import RatingsSlider from './RatingSlider';

const courseNumberOptions = [1, 2, 3, 4]
  .map((num) => (
    <span key={num}>
      <BoldText>{num}</BoldText>XX
    </span>
  ))
  .concat(
    <span>
      <BoldText>5</BoldText>XX+
    </span>,
  );

const currentTermString = termCodeToDate(getCurrentTermCode());
const nextTermString = termCodeToDate(getNextTermCode());

type SearchFilterProps = {
  profCourses: string[];
  filterState: SearchFilterState;
  setFilterState: Dispatch<SetStateAction<SearchFilterState>>;
  resetFilters: () => void;
  courseSearch: boolean;
  terms?: [string, string];
  requirements?: React.ReactNode;
  countLabel?: string;
  levels?: React.ReactNode[];
};

const SearchFilter = ({
  profCourses,
  filterState,
  setFilterState,
  resetFilters,
  courseSearch,
  terms,
  requirements,
  countLabel,
  levels,
}: SearchFilterProps) => {
  const theme = useTheme();

  const {
    courseCodes,
    currentTerm,
    nextTerm,
    courseTaught,
    numCourseRatings,
    numProfRatings,
    hasRoomAvailable,
  } = filterState;

  const setFilterKeyVal = useCallback(
    <K extends SearchFilterStateKey>(key: K, val: SearchFilterState[K]) => {
      setFilterState((prev) => {
        return { ...prev, [key]: val };
      });
    },
    [setFilterState],
  );

  useEffect(() => {
    if (!currentTerm && !nextTerm) {
      setFilterKeyVal('hasRoomAvailable', false);
    }
  }, [currentTerm, nextTerm, setFilterKeyVal]);

  return (
    <SearchFilterWrapper>
      <HeaderButtonWrapper>
        <SearchFilterHeader>{t('Filter your results')}</SearchFilterHeader>
      </HeaderButtonWrapper>
      {courseSearch ? (
        <>
          <SearchFilterSection>
            <SearchFilterText>{t('Course code')}</SearchFilterText>
            <MultiSelectButton
              options={levels || courseNumberOptions}
              selected={courseCodes}
              onClick={(idx) => {
                setFilterKeyVal('courseCodes', [
                  ...courseCodes.slice(0, idx),
                  !courseCodes[idx],
                  ...courseCodes.slice(idx + 1),
                ]);
              }}
            />
          </SearchFilterSection>
          <SearchFilterSection>
            <RatingsSlider
              label={countLabel}
              currentIndex={numCourseRatings}
              setSlider={(val) => setFilterKeyVal('numCourseRatings', val)}
            />
          </SearchFilterSection>
          <SearchFilterSection>
            <SearchFilterText>{t('Offered in')}</SearchFilterText>
            <RadioButtonWrapper>
              <RadioButton
                color={theme.primary}
                selected={currentTerm}
                options={[
                  `${t('This term')} (${terms?.[0] || currentTermString})`,
                ]}
                margin="8px 16px 0 0"
                onClick={() => {
                  setFilterKeyVal('currentTerm', !filterState.currentTerm);
                }}
                toggle
              />
              <RadioButton
                color={theme.primary}
                selected={nextTerm}
                options={[
                  `${t('Next term')} (${terms?.[1] || nextTermString})`,
                ]}
                margin="8px 0 0 0"
                onClick={() => {
                  setFilterKeyVal('nextTerm', !filterState.nextTerm);
                }}
                toggle
              />
            </RadioButtonWrapper>
          </SearchFilterSection>
          <SearchFilterSection style={{ marginTop: '24px' }}>
            {requirements ?? (
              <>
                <SearchFilterText>Requirements</SearchFilterText>
                {(filterState.currentTerm || filterState.nextTerm) && (
                  <>
                    <RadioButtonWrapper style={{ marginTop: '8px' }}>
                      <RadioButton
                        color={theme.primary}
                        selected={filterState.hasOnlineSection}
                        options={['Online courses']}
                        margin="8px 16px 0 0"
                        onClick={() =>
                          setFilterKeyVal(
                            'hasOnlineSection',
                            !filterState.hasOnlineSection,
                          )
                        }
                        toggle
                      />
                    </RadioButtonWrapper>

                    <RadioButtonWrapper style={{ marginTop: '8px' }}>
                      <RadioButton
                        color={theme.primary}
                        selected={hasRoomAvailable}
                        options={['Seats available']}
                        margin="8px 0 0 0"
                        onClick={() =>
                          setFilterKeyVal(
                            'hasRoomAvailable',
                            !filterState.hasRoomAvailable,
                          )
                        }
                        toggle
                      />
                    </RadioButtonWrapper>
                  </>
                )}
              </>
            )}{' '}
          </SearchFilterSection>
        </>
      ) : (
        <>
          <SearchFilterSection>
            <RatingsSlider
              label={countLabel}
              currentIndex={numProfRatings}
              setSlider={(val) => setFilterKeyVal('numProfRatings', val)}
            />
          </SearchFilterSection>
          <SearchFilterSection>
            <SearchFilterText>
              {chinese ? (
                '按授课课程筛选'
              ) : (
                <>
                  Show professors that
                  <br />
                  teach:
                </>
              )}
              <CourseFilterDropdown>
                <DropdownList
                  selectedIndex={courseTaught}
                  options={profCourses.map((code) =>
                    code === 'all courses'
                      ? chinese
                        ? '全部课程'
                        : code
                      : formatCourseCode(code),
                  )}
                  color={theme.courses}
                  onChange={(idx) => setFilterKeyVal('courseTaught', idx)}
                  searchable
                />
              </CourseFilterDropdown>
            </SearchFilterText>
          </SearchFilterSection>
        </>
      )}
      <Button
        className="mt-xl"
        onClick={resetFilters}
        onMouseDown={(e) => e.preventDefault()}
        variant="filter"
      >
        <X size={16} />
        {t('Clear Filter')}
      </Button>
    </SearchFilterWrapper>
  );
};

export default SearchFilter;
