import styled from 'styled-components';
import breakpoint from 'styled-components-breakpoint';

import { Icon, RightIcon, SearchInput } from 'components/input/styles/Textbox';
import { BottomBoxShadow, PageContent } from 'constants/Mixins';

import { FlowLogoWrapper } from './FlowLogo';
import { ProfileText } from './ProfileDropdown';

type NavbarSize = { $height: number };

export const NavbarWrapper = styled.div<NavbarSize>`
  top: 0;
  left: 0;
  width: 100vw;
  min-height: ${({ $height }) => $height}px;
  height: ${({ $height }) => $height}px;
  position: fixed;
  z-index: 11;
  background-color: ${({ theme }) => theme.white};
  border: 1px solid ${({ theme }) => theme.white};
  box-sizing: border-box;
  display: flex;
  ${BottomBoxShadow}

  &[data-compact] {
    ${FlowLogoWrapper} {
      font-size: 20px;
      margin-right: 28px;
    }

    ${SearchInput} {
      height: 38px;
      font-size: 16px;
      padding-left: 40px;
    }

    ${Icon}, ${RightIcon} {
      top: 50%;
      transform: translateY(-50%);
      display: flex;
      align-items: center;
    }

    ${Icon} {
      left: 12px;
    }

    ${ProfileText} button {
      font-size: 16px;
    }
  }

  &[data-collapsed]:not(:focus-within) {
    transform: translateY(-100%);
    box-shadow: none;
  }

  @media (prefers-reduced-motion: no-preference) {
    &[data-auto-hide] {
      transition: transform 180ms ease-out;
    }
  }
`;

export const NavbarContent = styled.div`
  ${PageContent}
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin: auto;

  ${breakpoint('zero', 'tablet')`
    padding: 0 16px;
    width: 100%;
  `}
`;

export const NavbarPlaceholder = styled.div<NavbarSize>`
  min-height: ${({ $height }) => $height}px;
  height: ${({ $height }) => $height}px;
  width: 100vw;
  content: '';
`;
