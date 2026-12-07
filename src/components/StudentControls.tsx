import type { ClassRoom, ClosingKey, Student, Tone } from '../types';
import { CLOSINGS, TONES } from '../data/templates';
import { Select } from './ui';

/** The two per-student dropdowns: Ending (closing) and Tone. */
export function EndingToneDropdowns({
  cls,
  student,
  onChange,
  compact = false,
}: {
  cls: ClassRoom;
  student: Student;
  onChange: (patch: Partial<Student>) => void;
  compact?: boolean;
}) {
  const classClosing = CLOSINGS.find((c) => c.id === cls.defaultClosing)?.label ?? '';
  const classTone = TONES.find((t) => t.id === cls.defaultTone)?.label ?? '';
  const sel = compact ? 'max-w-full py-1 text-xs' : 'w-full';
  return (
    <div className={compact ? 'flex min-w-0 max-w-full flex-wrap items-center gap-2' : 'grid gap-3 sm:grid-cols-2'}>
      <label className="flex min-w-0 max-w-full flex-col gap-1">
        <span className="text-xs font-medium text-slate-500">Ending</span>
        <Select
          className={sel}
          label="Ending"
          value={student.closing}
          onChange={(v) => onChange({ closing: v as ClosingKey | 'default' })}
          options={[{ value: 'default', label: `Class default (${classClosing})` }, ...CLOSINGS.map((c) => ({ value: c.id, label: c.label }))]}
        />
      </label>
      <label className="flex min-w-0 max-w-full flex-col gap-1">
        <span className="text-xs font-medium text-slate-500">Tone</span>
        <Select
          className={sel}
          label="Tone"
          value={student.tone}
          onChange={(v) => onChange({ tone: v as Tone | 'default' })}
          options={[{ value: 'default', label: `Class default (${classTone})` }, ...TONES.map((t) => ({ value: t.id, label: t.label }))]}
        />
      </label>
    </div>
  );
}
