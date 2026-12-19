import React from 'react';
import { LANDING_PAGE_ROUTE } from 'Routes';

import { BlueText, FlowLogoWrapper } from './styles/FlowLogo';

const FlowLogo = ({
  prefix = 'UW',
  name = 'Flow',
}: {
  prefix?: string;
  name?: string;
}) => (
  <FlowLogoWrapper to={LANDING_PAGE_ROUTE}>
    {prefix} <BlueText>{name}</BlueText>
  </FlowLogoWrapper>
);

export default FlowLogo;
