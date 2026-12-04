import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { cx } from './ui';

interface Props<T extends string> {
  value: T | undefined;
  options: readonly T[];
  styles: Record<T, string>;
  describe: (v: T) => string;
  row: number;
  col: number;
  label: string;
  advance: 'down' | 'right';
  onSet: (v: T | null) => void;
}

export const focusCell = (row: number, col: number) => {
  const el = document.querySelector<HTMLButtonElement>(`[data-cell="${row}:${col}"]`);
  if (el) {
    el.focus();
    return true;
  }
  return false;
};

/**
 * One fast-entry grid cell. Type a level (m 4 3 2 1 r / e g s n) to fill it and
 * move on; arrows move; Backspace clears; Enter or click opens a picker.
 */
export function LevelCell<T extends string>({ value, options, styles, describe, row, col, label, advance, onSet }: Props<T>) {
  const [open, setOpen] = useState(false);
  const btn = useRef<HTMLButtonElement>(null);
  const pop = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState({ top: 0, left: 0 });

  useLayoutEffect(() => {
    if (!open || !btn.current) return;
    const r = btn.current.getBoundingClientRect();
    const h = (options.length + 1) * 34 + 12;
    const below = r.bottom + 4 + h < window.innerHeight;
    setPos({ top: below ? r.bottom + 4 : Math.max(8, r.top - h - 4), left: Math.min(r.left + r.width / 2 - 96, window.innerWidth - 200) });
  }, [open, options.length]);

  useEffect(() => {
    if (!open) return;
    const close = (e: Event) => {
      if (pop.current?.contains(e.target as Node) || btn.current?.contains(e.target as Node)) return;
      setOpen(false);
    };
    const onScroll = () => setOpen(false);
    document.addEventListener('mousedown', close);
    window.addEventListener('scroll', onScroll, true);
    window.addEventListener('resize', onScroll);
    return () => {
      document.removeEventListener('mousedown', close);
      window.removeEventListener('scroll', onScroll, true);
      window.removeEventListener('resize', onScroll);
    };
  }, [open]);

  const next = () => (advance === 'down' ? focusCell(row + 1, col) : focusCell(row, col + 1) || focusCell(row + 1, 0));

  const choose = (v: T | null) => {
    onSet(v);
    setOpen(false);
    btn.current?.focus();
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    const k = e.key.length === 1 ? e.key.toUpperCase() : e.key;
    if (open) {
      if (e.key === 'Escape') {
        e.preventDefault();
        setOpen(false);
      }
      if ((options as readonly string[]).includes(k)) {
        e.preventDefault();
        choose(k as T);
      }
      return;
    }
    if ((options as readonly string[]).includes(k)) {
      e.preventDefault();
      onSet(k as T);
      next();
      return;
    }
    switch (e.key) {
      case 'ArrowUp':
        e.preventDefault();
        focusCell(row - 1, col);
        break;
      case 'ArrowDown':
        e.preventDefault();
        focusCell(row + 1, col);
        break;
      case 'ArrowLeft':
        e.preventDefault();
        focusCell(row, col - 1);
        break;
      case 'ArrowRight':
        e.preventDefault();
        focusCell(row, col + 1);
        break;
      case 'Backspace':
      case 'Delete':
      case '-':
      case '0':
        e.preventDefault();
        onSet(null);
        break;
      case 'Enter':
      case ' ':
        e.preventDefault();
        setOpen(true);
        break;
    }
  };

  return (
    <>
      <button
        ref={btn}
        type="button"
        data-cell={`${row}:${col}`}
        aria-label={`${label}: ${value ? describe(value) : 'not set'}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        title={value ? describe(value) : 'Type a level, or press Enter to choose'}
        onClick={() => setOpen((o) => !o)}
        onKeyDown={onKeyDown}
        className={cx(
          'h-8 w-11 rounded-md text-sm font-semibold tabular-nums transition-shadow focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-1',
          value ? styles[value] : 'border border-dashed border-slate-300 text-slate-300 hover:border-slate-400 hover:text-slate-400',
        )}
      >
        {value ?? '–'}
      </button>
      {open &&
        createPortal(
          <div
            ref={pop}
            role="listbox"
            aria-label={label}
            style={{ top: pos.top, left: Math.max(8, pos.left) }}
            className="fixed z-50 w-48 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl"
          >
            {options.map((o) => (
              <button
                key={o}
                role="option"
                aria-selected={value === o}
                onClick={() => choose(o)}
                className={cx('flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-sm hover:bg-slate-50', value === o && 'bg-slate-100')}
              >
                <span className={cx('inline-flex h-6 w-8 items-center justify-center rounded font-semibold', styles[o])}>{o}</span>
                <span className="text-slate-600">{describe(o)}</span>
              </button>
            ))}
            <button onClick={() => choose(null)} className="mt-0.5 flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-sm text-slate-500 hover:bg-slate-50">
              <span className="inline-flex h-6 w-8 items-center justify-center rounded border border-dashed border-slate-300">–</span>
              Clear
            </button>
          </div>,
          document.body,
        )}
    </>
  );
}
