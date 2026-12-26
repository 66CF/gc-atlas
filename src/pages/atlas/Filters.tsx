import React, { useState } from 'react';
import { ChevronDown, Sliders } from 'react-feather';

import DropdownList from 'components/input/DropdownList';
import { RATING_MULTIPLES } from 'pages/explorePage/RatingSlider';
import { SearchFilterState } from 'types/Common';
import { chinese, t } from 'utils/locale';
import { formatCourseCode } from 'utils/Misc';

import './filters.css';

function Range({
  label,
  value,
  max,
  change,
  rating = false,
}: {
  label: string;
  value: number;
  max: number;
  change: (value: number) => void;
  rating?: boolean;
}) {
  const n = RATING_MULTIPLES[value] || 0;
  const display = rating ? '★ ' + value.toFixed(1) : n + (chinese ? ' 条' : '');
  return (
    <label className="atlas-range">
      <span>
        {label}
        <output>{display}</output>
      </span>
      <input
        type="range"
        aria-label={label}
        aria-valuetext={display}
        min={0}
        max={max}
        value={value}
        step={rating ? 0.1 : 1}
        style={{ backgroundSize: (value / max) * 100 + '% 4px, 100% 4px' }}
        onChange={(e) => change(e.target.valueAsNumber)}
      />
    </label>
  );
}

interface Props {
  state: SearchFilterState;
  update: React.Dispatch<React.SetStateAction<SearchFilterState>>;
  reset: () => void;
  codes: string[];
  departments: string[];
  department: string;
  setDepartment: (value: string) => void;
  terms: string[];
  ratings: [string, number, (value: number) => void][];
}

export default function Filters({
  state,
  update,
  reset,
  codes,
  departments,
  department,
  setDepartment,
  terms,
  ratings,
}: Props) {
  const [expanded, setExpanded] = useState(false);
  const prof = state.exploreTab === 1;
  const count = (
    prof
      ? [state.courseTaught, state.numProfRatings]
      : [
          state.courseCodes.includes(false),
          department,
          state.currentTerm,
          state.nextTerm,
          state.numCourseRatings,
          ...ratings.map(([, value]) => value),
        ]
  ).filter(Boolean).length;
  const set = (patch: Partial<SearchFilterState>) =>
    update((prev) => ({ ...prev, ...patch }));
  const title =
    (chinese ? '筛选条件' : 'Filters') + (count ? ' (' + count + ')' : '');
  const field = prof ? (chinese ? '授课课程' : 'Course taught') : t('Subject');
  const minKey = prof ? 'numProfRatings' : 'numCourseRatings';
  return (
    <aside className="atlas-filters" aria-label={title}>
      <header>
        <strong>
          <Sliders size={17} />
          {title}
        </strong>
        <button
          className="filter-expand"
          aria-expanded={expanded}
          onClick={() => setExpanded(!expanded)}
        >
          <Sliders size={17} />
          {title}
          <ChevronDown size={15} />
        </button>
        <button className="filter-reset" disabled={!count} onClick={reset}>
          {chinese ? '重置' : 'Reset'}
        </button>
      </header>
      <div className={expanded ? 'filter-body expanded' : 'filter-body'}>
        {!prof && (
          <div>
            {chinese ? '课程级别' : 'Course level'}
            <div className="filter-levels">
              {state.courseCodes.map((selected, i) => (
                <button
                  key={i}
                  aria-pressed={selected}
                  onClick={() =>
                    set({
                      courseCodes: state.courseCodes.map((v, j) =>
                        j === i ? !v : v,
                      ),
                    })
                  }
                >
                  {i + 1}XXX{i === 4 ? '+' : ''}
                </button>
              ))}
            </div>
          </div>
        )}
        <div className="filter-choice">
          {field}
          <DropdownList
            searchable
            ariaLabel={field}
            color="currentColor"
            width="100%"
            menuOffset={4}
            itemHeight={32}
            maxItems={5}
            searchPlaceholder={
              prof
                ? chinese
                  ? '搜索课程'
                  : 'Search courses'
                : chinese
                ? '搜索学科'
                : 'Search subjects'
            }
            options={
              prof
                ? codes.map((code, i) =>
                    i
                      ? formatCourseCode(code)
                      : chinese
                      ? '全部课程'
                      : 'All courses',
                  )
                : departments
            }
            selectedIndex={
              prof
                ? state.courseTaught
                : Math.max(0, departments.indexOf(department))
            }
            onChange={(i) =>
              prof
                ? set({ courseTaught: i })
                : setDepartment(i ? departments[i] : '')
            }
          />
        </div>
        {!prof && (
          <section>
            {t('Offered in')}
            {(['currentTerm', 'nextTerm'] as const).map((key, i) => (
              <label key={key}>
                <input
                  type="checkbox"
                  checked={state[key]}
                  onChange={() => set({ [key]: !state[key] })}
                />
                {i ? t('Next term') : t('This term')}
                <span>{terms[i]}</span>
              </label>
            ))}
          </section>
        )}
        <section>
          <Range
            label={chinese ? '最少评价数' : 'Min reviews'}
            value={state[minKey]}
            max={RATING_MULTIPLES.length - 1}
            change={(v) => set({ [minKey]: v })}
          />
          {!prof &&
            ratings.map(([label, value, change]) => (
              <Range
                key={label}
                label={(chinese ? '最低' : 'Min ') + label}
                value={value}
                max={5}
                change={change}
                rating
              />
            ))}
        </section>
      </div>
    </aside>
  );
}
