import React from 'react';
import { getScoreStrokeColor } from '../utils/formatters';

interface ProgressBarProps {
  value: number;
  label?: string;
  rightText?: string;
  heightClass?: string;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  value,
  label,
  rightText,
  heightClass = 'h-2.5',
}) => {
  const clamped = Math.max(0, Math.min(100, value));
  const color = getScoreStrokeColor(clamped);

  return (
    <div className="w-full">
      {(label || rightText) && (
        <div className="flex items-center justify-between text-xs font-medium mb-1.5">
          <span className="text-slate-700">{label}</span>
          <span className="text-slate-900 font-semibold">{rightText ?? `${clamped}%`}</span>
        </div>
      )}
      <div className={`w-full bg-slate-100 rounded-full overflow-hidden ${heightClass}`}>
        <div
          className="h-full rounded-full transition-all duration-500 ease-out"
          style={{ width: `${clamped}%`, backgroundColor: color }}
        />
      </div>
    </div>
  );
};
