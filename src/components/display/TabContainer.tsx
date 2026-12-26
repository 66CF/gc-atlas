import React, { ReactNode, useState } from 'react';

import {
  ContainerWrapper,
  ContentContainer,
  Tab,
  TabsWrapper,
} from './styles/TabContainer';

type TabContainerProps = {
  className?: string;
  tabList: {
    onClick: () => void;
    title: ReactNode;
    render: () => ReactNode;
  }[];
  borderRadius?: boolean;
  initialSelectedTab?: number;
  onChange?: (index: number) => void;
  minTabWidth?: number;
  contentPadding?: string;
};

const TabContainer = ({
  className,
  tabList,
  borderRadius = true,
  contentPadding = '32px',
  initialSelectedTab = 0,
  minTabWidth = 0,
  onChange = () => {},
}: TabContainerProps) => {
  const [selectedTab, setSelectedTab] = useState(initialSelectedTab);

  return (
    <ContainerWrapper className={className} borderRadius={borderRadius}>
      <TabsWrapper>
        {tabList.map((tab, index) => (
          <Tab
            key={index}
            minWidth={minTabWidth}
            selected={index === selectedTab}
            aria-pressed={index === selectedTab}
            first={index === 0}
            last={index === tabList.length - 1}
            onClick={() => {
              tab.onClick();
              setSelectedTab(index);
              onChange(index);
            }}
            onMouseDown={(e) => e.preventDefault()}
            borderRadius={borderRadius}
          >
            {tab.title}
          </Tab>
        ))}
      </TabsWrapper>
      <ContentContainer padding={contentPadding}>
        {tabList[selectedTab].render()}
      </ContentContainer>
    </ContainerWrapper>
  );
};

export default TabContainer;
