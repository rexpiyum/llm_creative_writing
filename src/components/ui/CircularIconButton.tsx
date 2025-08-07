import React from 'react';
import styled, { keyframes, css } from 'styled-components';

const spin = keyframes`
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
`;

const Button = styled.button<{ size: number; $loading: boolean }>`
  position: relative;
  width: ${({ size }) => size}px;
  height: ${({ size }) => size}px;
  border-radius: 50%;
  border: none;
  background: #f0f0f0;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0;

  svg {
    width: 60%;
    height: 60%;
    fill: #333;
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

const Spinner = styled.div<{ size: number }>`
  position: absolute;
  top: -4px;
  left: -4px;
  width: ${({ size }) => size + 8}px;
  height: ${({ size }) => size + 8}px;
  border-radius: 50%;
  border: 2px dotted #3399ff;
  animation: ${spin} 6s linear infinite;
  pointer-events: none;
`;


type CircularIconButtonProps = {
  icon: React.ReactNode;
  onClick?: () => void;
  size?: number; // optional, defaults to 40
  loading?: boolean;
  disabled?: boolean;
};

export const CircularIconButton: React.FC<CircularIconButtonProps> = ({
  icon,
  onClick,
  size = 40,
  loading = false,
  disabled = false,
}) => {
  return (
    <Button
      size={size}
      onClick={onClick}
      disabled={disabled || loading}
      $loading={loading}
    >
      {icon}
      {loading && <Spinner size={size} />}
    </Button>
  );
};
