import React from 'react';
import styled from 'styled-components';

type EditableTextFieldProps = {
  value: string;
  onChange: (newValue: string) => void;
  placeholder?: string;
  disabled?: boolean;
};

const Input = styled.input`
  font-family: Georgia, serif;
  font-size: 16px;
  padding: 6px 10px;
  border: 1px solid #ccc;
  border-radius: 4px;
  width: 100%;
  background-color: white;

  &:focus {
    border-color: #3399ff;
    outline: none;
    box-shadow: 0 0 0 2px rgba(51, 153, 255, 0.2);
  }

  &:disabled {
    background-color: #f4f4f4;
    color: #888;
  }
`;

const EditableTextField: React.FC<EditableTextFieldProps> = ({
  value,
  onChange,
  placeholder,
  disabled = false,
}) => {
  return (
    <Input
      type="text"
      value={value}
      onChange={e => onChange(e.target.value)}
      placeholder={placeholder}
      disabled={disabled}
    />
  );
};

export default EditableTextField
