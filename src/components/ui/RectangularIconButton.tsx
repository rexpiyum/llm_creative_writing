import React from 'react';
import styled, { keyframes } from 'styled-components';
import { colorTheme } from './UI';


const Wrapper = styled.div`
  position: relative;
  display: inline-block;

  &:hover ${() => Tooltip} {
    opacity: 1;
    pointer-events: auto;
  }
`;

const Button = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 16px;
  background-color: ${colorTheme.primary};
  /* border: 1px solid ${colorTheme.border}; */
  border: none;
  border-radius: 12px;
  font-size: 16px;
  font-family: inherit;
  cursor: pointer;

  &:hover:not(:disabled) {
    background-color:${colorTheme.secondary};
  }

  &:disabled {
    cursor: not-allowed;
  }
`;

const IconWrapper = styled.div`
  position: relative;
  width: 32px;
  height: 32px;
  min-width: 32px;
  min-height: 32px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;

  svg {
    width: 18px;
    height: 18px;
    z-index: 1;
  }
`;

const spin = keyframes`
  to {
    transform: rotate(360deg);
  }
`;

const Spinner = styled.div`
  position: absolute;
  top: -4px;
  left: -4px;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  border: 2px dotted ${colorTheme.white};
  animation: ${spin} 7s linear infinite;
  pointer-events: none;
`;

const Label = styled.span`
  white-space: nowrap;
  font-weight: 700;
  color: ${colorTheme.white};
`;

const Tooltip = styled.div`
  position: absolute;
  top: -36px;
  left: 0;
  background: #333;
  color: white;
  font-size: 12px;
  padding: 6px 10px;
  border-radius: 4px;
  white-space: nowrap;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.2s ease;
  z-index: 10;
`;

type RectangularIconButtonProps = {
  label: string;
  icon: React.ReactNode;
  tooltip?: string;
  onClick?: () => void;
  loading?: boolean;
  disabled?: boolean;
};

export const RectangularIconButton: React.FC<RectangularIconButtonProps> = ({
  label,
  icon,
  tooltip,
  onClick,
  loading = false,
  disabled = false,
}) => {
  return (
    <Wrapper>
      <Button onClick={onClick} disabled={disabled || loading}>
        <IconWrapper>
          {icon}
          {loading && <Spinner />}
        </IconWrapper>
        <Label>{label}</Label>
      </Button>
      {tooltip && <Tooltip>{tooltip}</Tooltip>}
    </Wrapper>
  );
};

export default RectangularIconButton;

