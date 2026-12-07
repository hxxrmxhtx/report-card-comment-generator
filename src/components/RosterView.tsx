import { Fragment, useMemo, useRef, useState } from 'react';
import { ArrowDown, ArrowRight, ChevronDown, ChevronRight, Pencil, RotateCcw, Shuffle, Trash2, Upload, UserPlus } from 'lucide-react';
import type { ClassRoom, LearningSkillId, Level, LSLevel, Pronoun, Student } from '../types';
import {
  ATTENDANCE_OPTIONS,
  ENGAGEMENT_OPTIONS,
  LEARNING_SKILLS,
  LEVEL_INFO,
  LEVELS,
  LS_INFO,
  LS_LEVELS,
  PARTICIPATION_OPTIONS,
} from '../data/templates';
import { PRONOUN_LABELS } from '../utils/grammar';
import { activeTopics, displayName, fullName, generateComment, shuffleStudent } from '../utils/commentGenerator';
import { newStudent, nextSeed } from '../utils/factories';
import { parseRoster, type NameOrder } from '../utils/roster';
import { readFileText } from '../utils/storage';
import { focusCell, LevelCell } from './LevelCell';
import { EndingToneDropdowns } from './StudentControls';
import { Button, Card, cx, IconButton, inputCls, LEVEL_STYLE, LS_STYLE, PillGroup, SectionTitle, Select, useToast } from './ui';

interface Props {
  cls: ClassRoom;
  update: (fn: (c: ClassRoom) => ClassRoom) => void;
  updateStudent: (id: string, fn: (s: Student) => Student) => void;
  goToTopics: () => void;
}

const PRONOUN_OPTIONS = (['she', 'he', 'they', 'name'] as Pronoun[]).map((p) => ({ value: p, label: PRONOUN_LABELS[p] }));

export function RosterView({ cls, update, updateStudent, goToTopics }: Props) {
  const toast = useToast();
  const [advance, setAdvance] = useState<'down' | 'right'>('down');
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const topics = activeTopics(cls);
  const skills = cls.useLearningSkills ? LEARNING_SKILLS : [];
  const hiddenTopics = cls.topics.length - topics.length;

  const patch = (id: string, p: Partial<Student>) => updateStudent(id, (s) => ({ ...s, ...p }));

  const toggle = (id: string) =>
    setExpanded((e) => {
      const n = new Set(e);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });

  const removeStudent = (s: Student) => {
    const index = cls.students.findIndex((x) => x.id === s.id);
    update((c) => ({ ...c, students: c.students.filter((x) => x.id !== s.id) }));
    toast(`Removed ${fullName(s)}`, {
      action: {
        label: 'Undo',
        run: () =>
          update((c) => {
            const students = [...c.students];
            students.splice(Math.min(index, students.length), 0, s);
            return { ...c, students };
          }),
      },
    });
  };

  const totalCols = 3 + topics.length + skills.length + 1;

  return (
    <div className="space-y-5">
      <AddStudents cls={cls} update={update} />

      <Card flush>
        <div className="flex flex-wrap items-start justify-between gap-3 px-5 pt-5">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Levels</h2>
            <p className="mt-0.5 text-sm text-slate-500">
              Click a cell, or tab to it and type <Kbd>M</Kbd> <Kbd>4</Kbd> <Kbd>3</Kbd> <Kbd>2</Kbd> <Kbd>1</Kbd> <Kbd>R</Kbd> for topics and{' '}
              <Kbd>E</Kbd> <Kbd>G</Kbd> <Kbd>S</Kbd> <Kbd>N</Kbd> for learning skills. Arrows move, <Kbd>Backspace</Kbd> clears. Open a student (▸) for
              attendance, tone, ending, and a live preview.
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-500">
            After typing, move
            <div className="inline-flex rounded-lg border border-slate-300 p-0.5">
              {(['down', 'right'] as const).map((d) => (
                <button
                  key={d}
                  aria-pressed={advance === d}
                  onClick={() => setAdvance(d)}
                  className={cx('flex items-center gap-1 rounded-md px-2 py-1', advance === d ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:bg-slate-100')}
                >
                  {d === 'down' ? <ArrowDown size={13} /> : <ArrowRight size={13} />} {d}
                </button>
              ))}
            </div>
          </div>
        </div>

        <Legend showSkills={skills.length > 0} />

        {topics.length === 0 && (
          <div className="mx-5 mb-3 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">
            {cls.topics.length ? 'All topics are switched off.' : 'This class has no topics yet.'}{' '}
            <button className="font-semibold underline" onClick={goToTopics}>
              Add topics
            </button>{' '}
            to get a column for each one.
          </div>
        )}
        {hiddenTopics > 0 && topics.length > 0 && (
          <p className="mx-5 mb-2 text-xs text-slate-500">
            {hiddenTopics} topic(s) switched off and hidden.{' '}
            <button className="underline" onClick={goToTopics}>
              Manage topics
            </button>
          </p>
        )}

        {cls.students.length === 0 ? (
          <div className="mx-5 mb-5 rounded-xl border-2 border-dashed border-slate-200 px-6 py-10 text-center text-sm text-slate-500">
            No students yet. Paste or upload your class list above.
          </div>
        ) : (
          <div className="overflow-x-auto border-t border-slate-200">
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="sticky left-0 z-10 bg-slate-50" colSpan={2} />
                  {topics.length > 0 && (
                    <th colSpan={topics.length} className="border-l border-slate-200 px-2 pt-2.5 text-center">
                      Topics
                    </th>
                  )}
                  {skills.length > 0 && (
                    <th colSpan={skills.length} className="border-l border-slate-200 px-2 pt-2.5 text-center">
                      Learning skills
                    </th>
                  )}
                  <th colSpan={2} className="border-l border-slate-200" />
                </tr>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs text-slate-600">
                  <th className="sticky left-0 z-10 min-w-36 bg-slate-50 px-3 sm:min-w-48 py-2 text-left font-semibold">Student</th>
                  <th className="px-2 py-2 text-left font-semibold">Pronoun</th>
                  {topics.map((t, i) => (
                    <th key={t.id} title={t.name} className={cx('max-w-28 px-1.5 py-2 align-bottom font-medium leading-tight', i === 0 && 'border-l border-slate-200')}>
                      <span className="line-clamp-3">{t.name}</span>
                    </th>
                  ))}
                  {skills.map((l, i) => (
                    <th key={l.id} title={l.label} className={cx('px-1.5 py-2 align-bottom font-medium', i === 0 && 'border-l border-slate-200')}>
                      {l.abbr}
                    </th>
                  ))}
                  <th className="border-l border-slate-200 px-2 py-2 text-left font-medium" title="Attendance · Participation · Engagement">
                    Att · Part · Eng
                  </th>
                  <th className="w-10" />
                </tr>
              </thead>
              <tbody>
                {cls.students.map((s, row) => {
                  const open = expanded.has(s.id);
                  return (
                    <Fragment key={s.id}>
                      <tr className={cx('border-b border-slate-100 hover:bg-slate-50/60', open && 'bg-indigo-50/40')}>
                        <td className="sticky left-0 z-10 bg-white px-2 py-1.5">
                          <button onClick={() => toggle(s.id)} aria-expanded={open} className="flex w-full items-center gap-1.5 rounded-md px-1 py-0.5 text-left hover:bg-slate-100">
                            {open ? <ChevronDown size={15} className="shrink-0 text-indigo-600" /> : <ChevronRight size={15} className="shrink-0 text-slate-400" />}
                            <span className="min-w-0">
                              <span className="block truncate font-semibold text-slate-800">{displayName(s)}</span>
                              <span className="block truncate text-xs text-slate-400">{fullName(s)}</span>
                            </span>
                          </button>
                        </td>
                        <td className="px-2 py-1.5">
                          <Select
                            label={`Pronoun for ${fullName(s)}`}
                            className="py-1 text-xs"
                            value={s.pronoun}
                            onChange={(v) => patch(s.id, { pronoun: v })}
                            options={PRONOUN_OPTIONS}
                          />
                        </td>
                        {topics.map((t, i) => (
                          <td key={t.id} className={cx('px-1 py-1.5 text-center', i === 0 && 'border-l border-slate-100')}>
                            <LevelCell<Level>
                              value={s.levels[t.id]}
                              options={LEVELS}
                              styles={LEVEL_STYLE}
                              describe={(v) => LEVEL_INFO[v].label}
                              row={row}
                              col={i}
                              advance={advance}
                              label={`${t.name} for ${displayName(s)}`}
                              onSet={(v) =>
                                updateStudent(s.id, (st) => {
                                  const levels = { ...st.levels };
                                  if (v) levels[t.id] = v;
                                  else delete levels[t.id];
                                  return { ...st, levels };
                                })
                              }
                            />
                          </td>
                        ))}
                        {skills.map((l, i) => (
                          <td key={l.id} className={cx('px-1 py-1.5 text-center', i === 0 && 'border-l border-slate-100')}>
                            <LevelCell<LSLevel>
                              value={s.skills[l.id]}
                              options={LS_LEVELS}
                              styles={LS_STYLE}
                              describe={(v) => LS_INFO[v]}
                              row={row}
                              col={topics.length + i}
                              advance={advance}
                              label={`${l.label} for ${displayName(s)}`}
                              onSet={(v) =>
                                updateStudent(s.id, (st) => {
                                  const sk = { ...st.skills };
                                  if (v) sk[l.id as LearningSkillId] = v;
                                  else delete sk[l.id as LearningSkillId];
                                  return { ...st, skills: sk };
                                })
                              }
                            />
                          </td>
                        ))}
                        <td className="border-l border-slate-100 px-2 py-1.5">
                          <button onClick={() => toggle(s.id)} className="flex gap-1" title="Open to set attendance, participation & engagement">
                            <ApeDot on={!!s.attendance} bad={s.attendance === 'frequent' || s.attendance === 'occasional'} label="Att" />
                            <ApeDot on={!!s.participation} bad={s.participation === 'encourage'} label="Part" />
                            <ApeDot on={!!s.engagement} bad={s.engagement === 'redirect'} label="Eng" />
                          </button>
                        </td>
                        <td className="px-1 text-right">
                          <IconButton label={`Remove ${fullName(s)}`} className="hover:text-rose-600" onClick={() => removeStudent(s)}>
                            <Trash2 size={15} />
                          </IconButton>
                        </td>
                      </tr>
                      {open && (
                        <tr className="border-b border-slate-200 bg-indigo-50/40">
                          <td colSpan={totalCols} className="p-0">
                            <div className="sticky left-0 w-[min(100vw-3rem,1100px)] max-w-full p-4">
                              <StudentDetail cls={cls} s={s} patch={(p) => patch(s.id, p)} onDone={() => { toggle(s.id); focusCell(row, 0); }} />
                            </div>
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}

function Kbd({ children }: { children: React.ReactNode }) {
  return <kbd className="rounded border border-slate-300 bg-slate-50 px-1 font-mono text-[11px] text-slate-700">{children}</kbd>;
}

function ApeDot({ on, bad, label }: { on: boolean; bad: boolean; label: string }) {
  return (
    <span
      className={cx(
        'rounded px-1.5 py-0.5 text-[10px] font-semibold',
        !on ? 'bg-slate-100 text-slate-400' : bad ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800',
      )}
    >
      {label}
    </span>
  );
}

function Legend({ showSkills }: { showSkills: boolean }) {
  return (
    <div className="flex flex-wrap gap-x-4 gap-y-1.5 px-5 pb-3 pt-3 text-xs text-slate-600">
      {LEVELS.map((l) => (
        <span key={l} className="flex items-center gap-1.5">
          <span className={cx('inline-flex h-5 w-6 items-center justify-center rounded text-[11px] font-bold', LEVEL_STYLE[l])}>{l}</span>
          {LEVEL_INFO[l].label.replace(/^Level \d: /, '')}
        </span>
      ))}
      {showSkills && (
        <>
          <span className="hidden h-5 w-px bg-slate-200 sm:block" />
          {LS_LEVELS.map((l) => (
            <span key={l} className="flex items-center gap-1.5">
              <span className={cx('inline-flex h-5 w-6 items-center justify-center rounded text-[11px] font-bold', LS_STYLE[l])}>{l}</span>
              {LS_INFO[l]}
            </span>
          ))}
        </>
      )}
    </div>
  );
}

/* ---------------- Expanded student panel ---------------- */

function StudentDetail({ cls, s, patch, onDone }: { cls: ClassRoom; s: Student; patch: (p: Partial<Student>) => void; onDone: () => void }) {
  const gen = useMemo(() => generateComment(cls, s), [cls, s]);
  const [editing, setEditing] = useState(false);
  const toast = useToast();
  const shuffle = () => shuffleStudent(cls, s, patch, toast);
  const text = s.editedComment ?? gen.text;
  const len = gen.empty && s.editedComment === null ? 0 : text.length;
  const over = cls.charLimit ? len > cls.charLimit : false;
  const near = cls.charLimit ? !over && !(gen.shortened && s.editedComment === null) && len > cls.charLimit * 0.9 : false;

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div className="space-y-4">
        <div className="grid gap-2 sm:grid-cols-3">
          <label className="text-xs font-medium text-slate-500">
            First name
            <input className={cx(inputCls, 'mt-1 py-1.5')} value={s.firstName} onChange={(e) => patch({ firstName: e.target.value })} />
          </label>
          <label className="text-xs font-medium text-slate-500">
            Last name
            <input className={cx(inputCls, 'mt-1 py-1.5')} value={s.lastName} onChange={(e) => patch({ lastName: e.target.value })} />
          </label>
          <label className="text-xs font-medium text-slate-500">
            Name used in comment
            <input
              className={cx(inputCls, 'mt-1 py-1.5')}
              placeholder={s.firstName || 'Preferred name'}
              value={s.preferredName}
              onChange={(e) => patch({ preferredName: e.target.value })}
            />
          </label>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-3.5">
          <p className="mb-0.5 text-sm font-semibold text-slate-800">Attendance, participation & engagement</p>
          <p className="mb-3 text-xs text-slate-500">Optional. Click once to include a sentence, click again to remove it.</p>
          <div className="space-y-2.5">
            <ApeRow label="Attendance">
              <PillGroup
                label="Attendance"
                value={s.attendance}
                onChange={(v) => patch({ attendance: v })}
                options={ATTENDANCE_OPTIONS.map((o) => ({ id: o.id, label: o.label, tone: o.id === 'consistent' ? 'good' : o.id === 'occasional' ? 'mid' : 'low' }))}
              />
            </ApeRow>
            <ApeRow label="Participation">
              <PillGroup
                label="Participation"
                value={s.participation}
                onChange={(v) => patch({ participation: v })}
                options={PARTICIPATION_OPTIONS.map((o) => ({ id: o.id, label: o.label, tone: o.id === 'active' ? 'good' : o.id === 'listener' ? 'good' : 'mid' }))}
              />
            </ApeRow>
            <ApeRow label="Engagement">
              <PillGroup
                label="Engagement"
                value={s.engagement}
                onChange={(v) => patch({ engagement: v })}
                options={ENGAGEMENT_OPTIONS.map((o) => ({ id: o.id, label: o.label, tone: o.id === 'redirect' ? 'mid' : 'good' }))}
              />
            </ApeRow>
          </div>
        </div>

        <EndingToneDropdowns cls={cls} student={s} onChange={patch} />

        <label className="block text-xs font-medium text-slate-500">
          Personal note (optional)
          <textarea
            className={cx(inputCls, 'mt-1 min-h-16 resize-y')}
            placeholder="e.g. Her Desmos project on population growth was a class highlight."
            value={s.note}
            onChange={(e) => patch({ note: e.target.value })}
          />
        </label>
      </div>

      <div className="flex flex-col rounded-xl border border-slate-200 bg-white p-3.5">
        <div className="mb-2 flex items-center justify-between gap-2">
          <p className="text-sm font-semibold text-slate-800">Live preview</p>
          <div className="flex items-center gap-2">
            {s.editedComment !== null && <span className="rounded-full bg-violet-100 px-2 py-0.5 text-[11px] font-semibold text-violet-700">Edited</span>}
            {s.editedComment === null && gen.shortened && <span className="rounded-full bg-teal-50 px-2 py-0.5 text-[11px] font-semibold text-teal-700">Shortened to fit</span>}
            <span className={cx('text-xs tabular-nums', over ? 'font-semibold text-rose-600' : near ? 'font-semibold text-amber-600' : 'text-slate-500')}>
              {len}
              {cls.charLimit ? ` / ${cls.charLimit}` : ''} characters
            </span>
          </div>
        </div>
        {editing ? (
          <textarea
            autoFocus
            className={cx(inputCls, 'min-h-40 flex-1 resize-y leading-relaxed')}
            aria-label={`Edit comment for ${displayName(s)}`}
            value={s.editedComment ?? gen.text}
            onChange={(e) => patch({ editedComment: e.target.value })}
            onBlur={() => setEditing(false)}
          />
        ) : gen.empty && s.editedComment === null ? (
          <p className="flex-1 whitespace-pre-wrap text-sm italic leading-relaxed text-slate-400">{text}</p>
        ) : (
          <p
            className="flex-1 cursor-text whitespace-pre-wrap rounded-lg px-1 py-0.5 text-sm leading-relaxed text-slate-700 hover:bg-slate-50"
            onClick={() => setEditing(true)}
            title="Click to edit"
          >
            {text}
          </p>
        )}
        {s.editedComment !== null && (
          <p className="mt-1.5 text-xs text-violet-700">Edited by hand: changes to levels, tone, or ending won't update this comment until you reset it.</p>
        )}
        <div className="mt-3 flex flex-wrap justify-end gap-2">
          <Button size="sm" variant="ghost" onClick={() => shuffle()} disabled={s.editedComment !== null || gen.empty} title="Try different wording">
            <Shuffle size={14} /> Shuffle wording
          </Button>
          {s.editedComment !== null ? (
            <Button size="sm" variant="ghost" onClick={() => { patch({ editedComment: null }); setEditing(false); }}>
              <RotateCcw size={14} /> Reset to template
            </Button>
          ) : (
            <Button size="sm" variant="ghost" onClick={() => setEditing(true)} disabled={gen.empty}>
              <Pencil size={14} /> Edit
            </Button>
          )}
          <Button size="sm" onClick={onDone}>
            Done
          </Button>
        </div>
      </div>
    </div>
  );
}

function ApeRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid items-center gap-1.5 sm:grid-cols-[110px_1fr]">
      <span className="text-xs font-medium text-slate-600">{label}</span>
      {children}
    </div>
  );
}

/* ---------------- Add students ---------------- */

/** "maya" → "Maya", "o'brien-smith" → "O'Brien-Smith"; names with any capitals are kept as typed. */
const fixCase = (n: string) => (n && n === n.toLowerCase() ? n.replace(/(^|[\s'\-])([a-z])/g, (_m, a: string, b: string) => a + b.toUpperCase()) : n);

function AddStudents({ cls, update }: { cls: ClassRoom; update: (fn: (c: ClassRoom) => ClassRoom) => void }) {
  const toast = useToast();
  const [text, setText] = useState('');
  const [order, setOrder] = useState<NameOrder>('last-first');
  const [open, setOpen] = useState(cls.students.length === 0);
  const fileRef = useRef<HTMLInputElement>(null);

  const add = (raw: string) => {
    const parsed = parseRoster(raw, order);
    if (!parsed.length) {
      toast('No names found. Put one student per line.', { kind: 'error' });
      return;
    }
    update((c) => {
      let seed = nextSeed(c);
      const students = parsed.map((p) => newStudent({ firstName: fixCase(p.firstName), lastName: fixCase(p.lastName), preferredName: p.preferredName ?? '', pronoun: p.pronoun ?? 'name' }, seed++));
      return { ...c, students: [...c.students, ...students] };
    });
    toast(`Added ${parsed.length} student${parsed.length === 1 ? '' : 's'}`);
    setText('');
  };

  return (
    <Card className={open ? undefined : 'pb-1'}>
      <SectionTitle
        title="Add students"
        hint={cls.students.length ? `${cls.students.length} student${cls.students.length === 1 ? '' : 's'} in ${cls.name}.` : undefined}
        right={
          cls.students.length > 0 ? (
            <Button size="sm" variant="ghost" onClick={() => setOpen((o) => !o)}>
              <UserPlus size={14} /> {open ? 'Hide' : 'Add more students'}
            </Button>
          ) : undefined
        }
      />
      {open && (
        <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_auto]">
          <div>
            <textarea
              className={cx(inputCls, 'min-h-28 resize-y font-mono text-[13px]')}
              placeholder={'One student per line, for example:\nChen, Maya, F\nDaniel Ross, M\nAlex Rivera, they\nPriya Shah'}
              aria-label="Student list"
              value={text}
              onChange={(e) => setText(e.target.value)}
            />
            <p className="mt-1.5 text-xs text-slate-500">
              Works with “First Last”, “Last, First”, or a spreadsheet with First/Last/Pronoun columns. An optional F, M, or they at the end sets the
              pronoun; otherwise students start as <em>Name only</em>, which never uses pronouns.
            </p>
          </div>
          <div className="flex flex-col gap-2 md:w-48">
            <Button variant="primary" onClick={() => add(text)} disabled={!text.trim()}>
              <UserPlus size={16} /> Add to class
            </Button>
            <Button onClick={() => fileRef.current?.click()}>
              <Upload size={16} /> Upload .csv / .txt
            </Button>
            <input
              ref={fileRef}
              type="file"
              accept=".csv,.txt,.tsv,text/csv,text/plain"
              className="hidden"
              onChange={async (e) => {
                const f = e.target.files?.[0];
                e.target.value = '';
                if (!f) return;
                try {
                  add(await readFileText(f));
                } catch (err) {
                  toast((err as Error).message, { kind: 'error' });
                }
              }}
            />
            <label className="mt-1 text-xs text-slate-500">
              Two names with a comma are
              <Select
                className="mt-1 w-full py-1 text-xs"
                label="Name order"
                value={order}
                onChange={setOrder}
                options={[
                  { value: 'last-first', label: 'Last, First' },
                  { value: 'first-last', label: 'First, Last' },
                ]}
              />
            </label>
          </div>
        </div>
      )}
    </Card>
  );
}
