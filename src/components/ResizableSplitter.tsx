import React, { useEffect, useRef, useState } from 'react';

interface ResizableSplitterProps {
  direction?: 'horizontal' | 'vertical';
  splitRatio: number; // 0.0 to 1.0
  onSplitChange: (newRatio: number) => void;
  minRatio?: number;
  maxRatio?: number;
  defaultRatio?: number;
  className?: string;
  isDark?: boolean;
}

export const ResizableSplitter: React.FC<ResizableSplitterProps> = React.memo(({
  direction = 'horizontal',
  splitRatio,
  onSplitChange,
  minRatio = 0.2,
  maxRatio = 0.8,
  defaultRatio = 0.5,
  className = '',
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const splitterRef = useRef<HTMLDivElement>(null);

  const handlePointerDown = (e: React.PointerEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDoubleClick = () => {
    onSplitChange(defaultRatio);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    const step = 0.02;
    if (direction === 'horizontal') {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        onSplitChange(Math.max(minRatio, splitRatio - step));
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        onSplitChange(Math.min(maxRatio, splitRatio + step));
      } else if (e.key === 'Home') {
        e.preventDefault();
        onSplitChange(defaultRatio);
      }
    } else {
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        onSplitChange(Math.max(minRatio, splitRatio - step));
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        onSplitChange(Math.min(maxRatio, splitRatio + step));
      } else if (e.key === 'Home') {
        e.preventDefault();
        onSplitChange(defaultRatio);
      }
    }
  };

  useEffect(() => {
    if (!isDragging) return;

    const handlePointerMove = (e: PointerEvent) => {
      const parent = splitterRef.current?.parentElement;
      if (!parent) return;

      const rect = parent.getBoundingClientRect();
      let newRatio = splitRatio;

      if (direction === 'horizontal') {
        const clientX = e.clientX;
        const width = rect.width;
        if (width > 0) {
          const offsetX = clientX - rect.left;
          newRatio = Math.max(minRatio, Math.min(maxRatio, offsetX / width));
        }
      } else {
        const clientY = e.clientY;
        const height = rect.height;
        if (height > 0) {
          const offsetY = clientY - rect.top;
          newRatio = Math.max(minRatio, Math.min(maxRatio, offsetY / height));
        }
      }

      onSplitChange(newRatio);
    };

    const handlePointerUp = () => {
      setIsDragging(false);
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);

    document.body.style.userSelect = 'none';
    document.body.style.cursor = direction === 'horizontal' ? 'col-resize' : 'row-resize';

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
      document.body.style.userSelect = '';
      document.body.style.cursor = '';
    };
  }, [isDragging, direction, minRatio, maxRatio, onSplitChange, splitRatio]);

  const isHoriz = direction === 'horizontal';

  return (
    <div
      ref={splitterRef}
      role="separator"
      tabIndex={0}
      aria-orientation={direction}
      aria-valuenow={Math.round(splitRatio * 100)}
      aria-valuemin={Math.round(minRatio * 100)}
      aria-valuemax={Math.round(maxRatio * 100)}
      onPointerDown={handlePointerDown}
      onDoubleClick={handleDoubleClick}
      onKeyDown={handleKeyDown}
      title="Drag to resize · Double-click to reset"
      className={`group relative flex items-center justify-center transition-colors select-none z-20 outline-none ${
        isHoriz
          ? 'w-2 sm:w-2.5 h-full cursor-col-resize hover:bg-flame-500/20 active:bg-flame-500/35 border-x border-ide-hairline'
          : 'h-2 sm:h-2.5 w-full cursor-row-resize hover:bg-flame-500/20 active:bg-flame-500/35 border-y border-ide-hairline'
      } ${
        isDragging ? 'bg-flame-500/35' : 'bg-ide-surface'
      } ${className}`}
    >
      {/* Central Grip Indicator */}
      <div
        className={`flex items-center justify-center transition-all ${
          isHoriz ? 'flex-col gap-0.5' : 'flex-row gap-0.5'
        }`}
      >
        <span
          className={`rounded-full transition-colors ${
            isDragging
              ? 'bg-flame-500'
              : 'bg-ide-muted group-hover:bg-flame-500'
          } ${isHoriz ? 'w-1 h-3' : 'h-1 w-3'}`}
        />
      </div>

      {/* Subtle hairline center track */}
      <div
        className={`absolute pointer-events-none transition-colors ${
          isHoriz
            ? 'top-0 bottom-0 left-1/2 -translate-x-1/2 w-[1px]'
            : 'left-0 right-0 top-1/2 -translate-y-1/2 h-[1px]'
        } ${
          isDragging
            ? 'bg-flame-500'
            : 'bg-transparent group-hover:bg-flame-500/50'
        }`}
      />
    </div>
  );
});
