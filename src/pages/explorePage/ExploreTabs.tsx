import React from 'react';

import TabContainer from 'components/display/TabContainer';
import { t } from 'utils/locale';

export default function ExploreTabs({
  courses,
  profs,
  exploreTab,
  setExploreTab,
  results,
}: {
  courses?: number;
  profs?: number;
  exploreTab: number;
  setExploreTab: (tab: number) => void;
  results: () => React.ReactNode;
}) {
  return (
    <TabContainer
      tabList={[
        {
          onClick: () => setExploreTab(0),
          title: `${t('Courses')} ${
            courses !== undefined ? `(${courses})` : ''
          }`,
          render: results,
        },
        {
          onClick: () => setExploreTab(1),
          title: `${t('Profs')} ${profs !== undefined ? `(${profs})` : ''}`,
          render: results,
        },
      ]}
      initialSelectedTab={exploreTab}
      contentPadding="0"
    />
  );
}
