import { useMemo, useState } from 'react';
import { Check, ClipboardCopy, FileSpreadsheet, Pencil, Printer, RotateCcw, Shuffle } from 'lucide-react';
import type { ClassRoom, Student } from '../types';
import { TONES } from '../data/templates';
import { PRONOUN_LABELS } from '../utils/grammar';
import { finalComment, fullName, generateComment, resolveTone, shuffleStudent } from '../utils/commentGenerator';
import { EndingToneDropdowns } from './StudentControls';
import { Button, Card, copyToClipboard, cx, inputCls, Select, useToast } from './ui';

interface Props {
  cls: ClassRoom;
  update: (fn: (c: ClassRoom) => ClassRoom) => void;
  updateStudent: (id: string, fn: (s: Student) => Student) => void;
  goToRoster: () => void;
}

type CopyFormat = 'blocks' | 'tsv' | 'comments';

export function CommentsView({ cls, update, updateStudent, goToRoster }: Props) {
  const toast = useToast();
  const [format, setFormat] = useState<CopyFormat>('blocks');
  const [filter, setFilter] = useState<'all' | 'over' | 'empty' | 'edited'>('all');

  const rows = useMemo(
    () => cls.students.map((s) => ({ s, gen: generateComment(cls, s), text: finalComment(cls, s) })),
    [cls],
  );
  const overCount = cls.charLimit ? rows.filter((r) => r.text.length > cls.charLimit!).length : 0;
  const emptyCount = rows.filter((r) => !r.text).length;
  const editedCount = rows.filter((r) => r.s.editedComment !== null).length;

  const shown = rows.filter((r) =>
    filter === 'over' ? cls.charLimit && r.text.length > cls.charLimit : filter === 'empty' ? !r.text : filter === 'edited' ? r.s.editedComment !== null : true,
  );

  const copyAll = async () => {
    const ready = rows.filter((r) => r.text);
    const text =
      format === 'tsv'
        ? ready.map((r) => `${fullName(r.s)}\t${r.text}`).join('\n')
        : format === 'comments'
          ? ready.map((r) => r.text).join('\n\n')
          : ready.map((r) => `${fullName(r.s)}\n${r.text}`).join('\n\n');
    const ok = await copyToClipboard(text);
    toast(ok ? `Copied ${ready.length} comment${ready.length === 1 ? '' : 's'}` : 'Copy failed. Try the Excel export instead.', { kind: ok ? 'info' : 'error' });
  };

  const exportXlsx = async () => {
    try {
      const { exportClassXlsx } = await import('../utils/exportXlsx');
      exportClassXlsx(cls);
      toast('Excel file downloaded');
    } catch {
      toast('Could not create the Excel file.', { kind: 'error' });
    }
  };

  if (!cls.students.length)
    return (
      <Card>
        <div className="py-10 text-center text-sm text-slate-500">
          No students in {cls.name} yet.{' '}
          <button className="font-semibold text-indigo-600 underline" onClick={goToRoster}>
            Add your class list
          </button>{' '}
          to start generating comments.
        </div>
      </Card>
    );

  return (
    <div className="space-y-4">
      <div className="sticky top-0 z-20 rounded-2xl border border-slate-200 bg-white/95 px-4 py-3 shadow-sm backdrop-blur">
        <div className="flex flex-wrap items-center gap-2">
          <Button
            onClick={() => {
              update((c) => ({ ...c, students: c.students.map((s) => ({ ...s, seed: s.seed + 1 })) }));
              toast(editedCount ? 'New wording for all comments (edited comments unchanged)' : 'New wording for all comments');
            }}
          >
            <Shuffle size={16} /> Shuffle all
          </Button>
          <div className="flex min-w-0 max-w-full items-center">
            <Button className="shrink-0 rounded-r-none" onClick={copyAll}>
              <ClipboardCopy size={16} /> Copy all
            </Button>
            <Select
              label="Copy format"
              className="-ml-px min-w-0 rounded-l-none py-2"
              value={format}
              onChange={setFormat}
              options={[
                { value: 'blocks', label: 'Name + comment' },
                { value: 'tsv', label: 'Spreadsheet (tab-separated)' },
                { value: 'comments', label: 'Comments only' },
              ]}
            />
          </div>
          <Button variant="primary" onClick={exportXlsx}>
            <FileSpreadsheet size={16} /> Export Excel
          </Button>
          <Button onClick={() => window.print()}>
            <Printer size={16} /> Print / Save PDF
          </Button>
          <div className="ml-auto flex flex-wrap items-center gap-1 text-xs">
            {(
              [
                ['all', `All (${rows.length})`],
                ...(cls.charLimit ? [['over', `Over limit (${overCount})`]] : []),
                ['empty', `Not started (${emptyCount})`],
                ['edited', `Edited (${editedCount})`],
              ] as [typeof filter, string][]
            ).map(([k, label]) => (
              <button
                key={k}
                aria-pressed={filter === k}
                onClick={() => setFilter(k)}
                className={cx(
                  'whitespace-nowrap rounded-full px-2.5 py-1 font-medium',
                  filter === k ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100',
                  k === 'over' && overCount > 0 && filter !== k && 'text-rose-600',
                )}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {shown.length === 0 && <p className="py-8 text-center text-sm text-slate-500">Nothing to show for this filter.</p>}

      <div className="space-y-3">
        {shown.map(({ s, gen, text }) => (
          <CommentCard key={s.id} cls={cls} s={s} genText={gen.empty ? '' : gen.text} emptyMsg={gen.empty ? gen.text : ''} shortened={gen.shortened} text={text} updateStudent={updateStudent} />
        ))}
      </div>
    </div>
  );
}

function CommentCard({
  cls,
  s,
  genText,
  emptyMsg,
  shortened,
  text,
  updateStudent,
}: {
  cls: ClassRoom;
  s: Student;
  genText: string;
  emptyMsg: string;
  shortened: boolean;
  text: string;
  updateStudent: (id: string, fn: (s: Student) => Student) => void;
}) {
  const toast = useToast();
  const [copied, setCopied] = useState(false);
  const [editing, setEditing] = useState(false);
  const patch = (p: Partial<Student>) => updateStudent(s.id, (st) => ({ ...st, ...p }));
  const edited = s.editedComment !== null;
  const shuffle = () => shuffleStudent(cls, s, patch, toast);
  const len = text.length;
  const over = cls.charLimit ? len > cls.charLimit : false;
  const near = cls.charLimit ? !over && !(shortened && !edited) && len > cls.charLimit * 0.9 : false;
  const toneLabel = TONES.find((t) => t.id === resolveTone(cls, s))?.label;

  const copy = async () => {
    if (!text) return;
    const ok = await copyToClipboard(text);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } else toast('Copy failed', { kind: 'error' });
  };

  return (
    <article
      className={cx(
        'rounded-2xl border bg-white p-4 shadow-sm transition-colors',
        over ? 'border-rose-300' : near ? 'border-amber-300' : 'border-slate-200',
      )}
    >
      <header className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="font-semibold text-slate-900">{fullName(s)}</h3>
          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] text-slate-600">{PRONOUN_LABELS[s.pronoun]}</span>
          <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[11px] text-indigo-700">{toneLabel}</span>
          {edited && <span className="rounded-full bg-violet-100 px-2 py-0.5 text-[11px] font-semibold text-violet-700">Edited</span>}
          {!edited && shortened && (
            <span
              className="rounded-full bg-teal-50 px-2 py-0.5 text-[11px] font-semibold text-teal-700"
              title="This comment was shortened to fit the class character limit: shorter wording first, then fewer extra details. Topics, concerns, and your note are always kept."
            >
              Shortened to fit
            </span>
          )}
        </div>
        <span
          className={cx(
            'rounded-full px-2 py-0.5 text-xs tabular-nums',
            over ? 'bg-rose-100 font-semibold text-rose-700' : near ? 'bg-amber-100 font-semibold text-amber-800' : 'text-slate-500',
          )}
          title={over ? 'Over the class character limit' : near ? 'Close to the class character limit' : undefined}
        >
          {len}
          {cls.charLimit ? ` / ${cls.charLimit}` : ''} characters
        </span>
      </header>

      {editing ? (
        <textarea
          autoFocus
          className={cx(inputCls, 'min-h-36 resize-y leading-relaxed')}
          aria-label={`Edit comment for ${fullName(s)}`}
          value={s.editedComment ?? genText}
          onChange={(e) => patch({ editedComment: e.target.value })}
          onBlur={() => setEditing(false)}
        />
      ) : text ? (
        <p
          className="cursor-text whitespace-pre-wrap rounded-lg px-1 py-0.5 text-[15px] leading-relaxed text-slate-700 hover:bg-slate-50"
          onClick={() => setEditing(true)}
          title="Click to edit"
        >
          {text}
        </p>
      ) : (
        <p className="text-sm italic text-slate-400">{emptyMsg || 'This comment is empty.'}</p>
      )}

      {over && (
        <p className="mt-1.5 text-xs text-rose-700">
          {edited
            ? 'Your edited text is over the character limit.'
            : cls.autoFit
              ? "Still over the limit after shortening. Shorten the personal note, or switch off a topic or two in Topics & Settings."
              : 'Over the character limit. Turn on “Shorten to fit” in Topics & Settings, or edit this comment.'}
        </p>
      )}
      {edited && (
        <p className="mt-1.5 text-xs text-violet-700">
          Edited by hand: changes to levels, tone, or ending won't update this comment until you reset it.
        </p>
      )}

      <footer className="mt-3 flex flex-wrap items-end justify-between gap-3 border-t border-slate-100 pt-3">
        <EndingToneDropdowns cls={cls} student={s} onChange={patch} compact />
        <div className="flex flex-wrap gap-1.5">
          <Button size="sm" variant="ghost" onClick={() => shuffle()} disabled={edited || !genText} title="Try different wording">
            <Shuffle size={14} /> Shuffle
          </Button>
          {edited ? (
            <Button size="sm" variant="ghost" onClick={() => { patch({ editedComment: null }); setEditing(false); }}>
              <RotateCcw size={14} /> Reset to template
            </Button>
          ) : (
            <Button size="sm" variant="ghost" onClick={() => setEditing(true)} disabled={!genText}>
              <Pencil size={14} /> Edit
            </Button>
          )}
          <Button size="sm" onClick={copy} disabled={!text}>
            {copied ? <Check size={14} className="text-teal-600" /> : <ClipboardCopy size={14} />} {copied ? 'Copied!' : 'Copy'}
          </Button>
        </div>
      </footer>
    </article>
  );
}

/** Print-only proofreading layout. */
export function PrintView({ cls }: { cls: ClassRoom }) {
  const date = new Date().toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' });
  return (
    <div className="print-view hidden print:block">
      <h1 className="text-2xl font-bold">{cls.name}</h1>
      <p className="mb-6 text-sm text-slate-600">
        Report card comments · {date} · {cls.students.length} students{cls.charLimit ? ` · limit ${cls.charLimit} characters` : ''}
      </p>
      {cls.students.map((s) => {
        const text = finalComment(cls, s);
        const over = cls.charLimit ? text.length > cls.charLimit : false;
        return (
          <section key={s.id} className="print-item mb-5 border-b border-slate-300 pb-4">
            <div className="mb-1 flex items-baseline justify-between">
              <h2 className="text-base font-bold">{fullName(s)}</h2>
              <span className={cx('text-xs', over ? 'font-bold' : '')}>
                {text.length} characters{over ? ' (over limit)' : ''}
              </span>
            </div>
            <p className="text-sm leading-relaxed">{text || '(No comment yet)'}</p>
          </section>
        );
      })}
    </div>
  );
}
