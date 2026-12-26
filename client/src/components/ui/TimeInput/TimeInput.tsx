import React from 'react';
import { Clock } from 'lucide-react';
import { Input, InputProps } from '../Input/Input';
import { maskTime, normalizeTime } from '../../../utils/timeInput';

interface TimeInputProps extends Omit<InputProps, 'type' | 'value' | 'onChange'> {
  value: string;
  onChange: (value: string) => void;
}

/**
 * 24-hour time field. The native type="time" follows the browser language and shows AM/PM in English
 * browsers, where noon is easily entered as 12:30 AM (= 00:30).
 */
export const TimeInput: React.FC<TimeInputProps> = ({ value, onChange, ...props }) => {
  const shown = maskTime(value || '');

  return (
    <Input
      placeholder="09:00"
      {...props}
      type="text"
      inputMode="numeric"
      autoComplete="off"
      icon={<Clock size={16} />}
      value={shown}
      onChange={(e) => onChange(maskTime(e.target.value))}
      onBlur={() => {
        const normalized = normalizeTime(shown);
        if (normalized !== shown) onChange(normalized);
      }}
    />
  );
};
