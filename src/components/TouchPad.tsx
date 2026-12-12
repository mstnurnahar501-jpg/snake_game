import React from 'react';
import {ArrowDown, ArrowLeft, ArrowRight, ArrowUp} from 'lucide-react';
import {Direction} from '../types/snake';

interface TouchPadProps {
  onDirection: (dir: Direction) => void;
  disabled?: boolean;
}

export const TouchPad: React.FC<TouchPadProps> = ({onDirection, disabled = false}) => {
  const btnBase =
    'flex items-center justify-center w-14 h-12 rounded-lg border border-slate-700 bg-slate-800/90 text-slate-200 active:bg-emerald-500 active:text-slate-950 active:border-emerald-400 transition-colors focus-visible:outline-2 focus-visible:outline-emerald-400 disabled:opacity-40 select-none touch-manipulation';

  return (
    <div className="flex flex-col items-center gap-1.5 pt-2" role="group" aria-label="Directional controls">
      <button
        type="button"
        disabled={disabled}
        onPointerDown={(e) => {
          e.preventDefault();
          onDirection('UP');
        }}
        className={btnBase}
        aria-label="Move Up"
      >
        <ArrowUp className="w-5 h-5" />
      </button>
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          disabled={disabled}
          onPointerDown={(e) => {
            e.preventDefault();
            onDirection('LEFT');
          }}
          className={btnBase}
          aria-label="Move Left"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <button
          type="button"
          disabled={disabled}
          onPointerDown={(e) => {
            e.preventDefault();
            onDirection('DOWN');
          }}
          className={btnBase}
          aria-label="Move Down"
        >
          <ArrowDown className="w-5 h-5" />
        </button>
        <button
          type="button"
          disabled={disabled}
          onPointerDown={(e) => {
            e.preventDefault();
            onDirection('RIGHT');
          }}
          className={btnBase}
          aria-label="Move Right"
        >
          <ArrowRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};
