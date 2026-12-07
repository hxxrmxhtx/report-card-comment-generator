import { useRef, useState } from 'react';
import { ArrowDown, ArrowUp, Download, GripVertical, Plus, Trash2, Upload } from 'lucide-react';
import type { ClassRoom, ClosingKey, Tone, Topic } from '../types';
import { CLOSINGS, TONES } from '../data/templates';
import { SUBJECT_PACKS } from '../data/subjectPacks';
import { newTopic } from '../utils/factories';
import { downloadText, readFileText, safeFileName } from '../utils/storage';
import { parseTopicLines, parseTopicsFile, topicsJson, type TopicFileEntry } from '../utils/topicsIO';
import { Button, Card, cx, IconButton, inputCls, Modal, SectionTitle, Select, Toggle, useToast } from './ui';

interface Props {
  cls: ClassRoom;
  classes: ClassRoom[];
  update: (fn: (c: ClassRoom) => ClassRoom) => void;
}

const LIMITS = {
  chars: ['', '500', '750', '1000', '1500', 'custom'],
  words: ['', '100', '150', '200', '250', '300', 'custom'],
} as const;
const DEFAULT_LIMIT = { chars: 1000, words: 150 } as const;

export function TopicsView({ cls, classes, update }: Props) {
  const toast = useToast();
  const [draft, setDraft] = useState('');
  const [dragId, setDragId] = useState<string | null>(null);
  const [overId, setOverId] = useState<string | null>(null);
  const [pending, setPending] = useState<{ topics: TopicFileEntry[]; source: string } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const [customLimit, setCustomLimit] = useState(
    Boolean(cls.charLimit && !(LIMITS[cls.limitUnit] as readonly string[]).includes(String(cls.charLimit))),
  );

  const setTopics = (fn: (t: Topic[]) => Topic[]) => update((c) => ({ ...c, topics: fn(c.topics) }));

  const addFromText = (text: string) => {
    const names = parseTopicLines(text);
    if (!names.length) return;
    const existing = new Set(cls.topics.map((t) => t.name.toLowerCase()));
    const fresh = names.filter((n) => !existing.has(n.toLowerCase()));
    setTopics((t) => [...t, ...fresh.map((n) => newTopic(n))]);
    if (fresh.length < names.length) toast(`Skipped ${names.length - fresh.length} topic(s) already in the list`);
    setDraft('');
  };

  const move = (from: number, to: number) =>
    setTopics((t) => {
      if (to < 0 || to >= t.length) return t;
      const next = [...t];
      const [it] = next.splice(from, 1);
      next.splice(to, 0, it);
      return next;
    });

  const removeTopic = (t: Topic) => {
    const used = cls.students.filter((s) => s.levels[t.id]).length;
    if (used && !confirm(`"${t.name}" has levels for ${used} student(s). Delete it and those levels? Tip: switch it off instead to keep the levels.`)) return;
    update((c) => ({
      ...c,
      topics: c.topics.filter((x) => x.id !== t.id),
      students: c.students.map((s) => {
        if (!s.levels[t.id]) return s;
        const levels = { ...s.levels };
        delete levels[t.id];
        return { ...s, levels };
      }),
    }));
  };

  const applyImport = (mode: 'append' | 'replace') => {
    if (!pending) return;
    if (mode === 'replace') {
      update((c) => ({
        ...c,
        topics: pending.topics.map((t) => newTopic(t.name, t.active)),
        students: c.students.map((s) => ({ ...s, levels: {} })),
      }));
    } else {
      const existing = new Set(cls.topics.map((t) => t.name.toLowerCase()));
      setTopics((t) => [...t, ...pending.topics.filter((x) => !existing.has(x.name.toLowerCase())).map((x) => newTopic(x.name, x.active))]);
    }
    toast(`Imported ${pending.topics.length} topic(s) from ${pending.source}`);
    setPending(null);
  };

  const otherClasses = classes.filter((c) => c.id !== cls.id && c.topics.length > 0);
  const activeCount = cls.topics.filter((t) => t.active).length;
  const limitValue = customLimit ? 'custom' : cls.charLimit ? String(cls.charLimit) : '';

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5 xl:grid-cols-[minmax(0,1fr)_380px]">
      <Card>
        <SectionTitle
          title="Topics"
          hint="Type what you've taught so far as short phrases, like “solving quadratic equations” or “persuasive writing”. Each topic becomes a column in Roster & Levels."
        />

        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            addFromText(draft);
          }}
        >
          <input
            className={inputCls}
            placeholder="Add a topic… (paste several lines to add many)"
            aria-label="New topic"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onPaste={(e) => {
              const text = e.clipboardData.getData('text');
              if (/\n/.test(text)) {
                e.preventDefault();
                addFromText(text);
              }
            }}
          />
          <Button type="submit" variant="primary" disabled={!draft.trim()}>
            <Plus size={16} /> Add
          </Button>
        </form>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <label htmlFor="subject-pack" className="text-xs font-medium text-slate-500">
            Or start from a subject:
          </label>
          <select
            id="subject-pack"
            className="min-w-0 max-w-full rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs text-slate-700 shadow-sm"
            value=""
            onChange={(e) => {
              const pack = SUBJECT_PACKS.find((p) => p.id === e.target.value);
              if (!pack) return;
              const existing = new Set(cls.topics.map((t) => t.name.toLowerCase()));
              const fresh = pack.topics.filter((n) => !existing.has(n.toLowerCase()));
              setTopics((t) => [...t, ...fresh.map((n) => newTopic(n))]);
              toast(
                fresh.length
                  ? `Added ${fresh.length} topic${fresh.length === 1 ? '' : 's'} from ${pack.label}. Rename them or switch off any you haven't covered.`
                  : 'Those topics are already in your list.',
              );
            }}
          >
            <option value="">Choose a subject…</option>
            {(['Any subject', 'Elementary', 'Secondary'] as const).map((g) => (
              <optgroup key={g} label={g}>
                {SUBJECT_PACKS.filter((p) => p.group === g).map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </div>

        {cls.topics.length === 0 ? (
          <div className="mt-5 rounded-xl border-2 border-dashed border-slate-200 px-6 py-10 text-center text-sm text-slate-500">
            No topics yet. Type what your class has learned this term, or start from a subject above.
          </div>
        ) : (
          <>
            <p className="mb-2 mt-5 text-xs text-slate-500">
              {activeCount} of {cls.topics.length} topics on. Turn a topic off to hide it from the grid and comments without losing its levels. Drag to reorder.
            </p>
            <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200">
              {cls.topics.map((t, i) => (
                <li
                  key={t.id}
                  draggable
                  onDragStart={(e) => {
                    setDragId(t.id);
                    e.dataTransfer.effectAllowed = 'move';
                  }}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setOverId(t.id);
                  }}
                  onDragLeave={() => setOverId((o) => (o === t.id ? null : o))}
                  onDrop={(e) => {
                    e.preventDefault();
                    const from = cls.topics.findIndex((x) => x.id === dragId);
                    if (from >= 0) move(from, i);
                    setDragId(null);
                    setOverId(null);
                  }}
                  onDragEnd={() => {
                    setDragId(null);
                    setOverId(null);
                  }}
                  className={cx(
                    'flex items-center gap-2 bg-white px-2 py-1.5 first:rounded-t-xl last:rounded-b-xl',
                    overId === t.id && dragId !== t.id && 'bg-indigo-50 ring-2 ring-inset ring-indigo-300',
                    dragId === t.id && 'opacity-50',
                  )}
                >
                  <GripVertical size={16} className="shrink-0 cursor-grab text-slate-300" aria-hidden />
                  <span className="w-6 shrink-0 text-right text-xs tabular-nums text-slate-400">{i + 1}</span>
                  <input
                    className={cx(
                      'min-w-0 flex-1 rounded-md border border-transparent bg-transparent px-2 py-1 text-sm hover:border-slate-200 focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-100',
                      !t.active && 'text-slate-400 line-through decoration-slate-300',
                    )}
                    value={t.name}
                    placeholder="Type a topic name (blank topics are left out)"
                    aria-label={`Topic ${i + 1} name`}
                    onChange={(e) => setTopics((ts) => ts.map((x) => (x.id === t.id ? { ...x, name: e.target.value.replace(/[{}]/g, '') } : x)))}
                  />
                  <Toggle
                    checked={t.active}
                    label={t.active ? `Turn off ${t.name}` : `Turn on ${t.name}`}
                    onChange={(v) => setTopics((ts) => ts.map((x) => (x.id === t.id ? { ...x, active: v } : x)))}
                  />
                  <IconButton label="Move up" disabled={i === 0} onClick={() => move(i, i - 1)}>
                    <ArrowUp size={15} />
                  </IconButton>
                  <IconButton label="Move down" disabled={i === cls.topics.length - 1} onClick={() => move(i, i + 1)}>
                    <ArrowDown size={15} />
                  </IconButton>
                  <IconButton label={`Delete ${t.name}`} className="hover:text-rose-600" onClick={() => removeTopic(t)}>
                    <Trash2 size={15} />
                  </IconButton>
                </li>
              ))}
            </ul>
          </>
        )}

        <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4">
          <span className="mr-1 text-xs font-medium text-slate-500">Share topic lists:</span>
          <Button
            size="sm"
            disabled={!cls.topics.length}
            onClick={() =>
              downloadText(`${safeFileName(cls.name)}_topics.json`, topicsJson(cls.name, cls.topics.map(({ name, active }) => ({ name, active }))))
            }
          >
            <Download size={14} /> Export topics
          </Button>
          <Button size="sm" onClick={() => fileRef.current?.click()}>
            <Upload size={14} /> Import topics
          </Button>
          <input
            ref={fileRef}
            type="file"
            accept=".json,.txt,application/json,text/plain"
            className="hidden"
            onChange={async (e) => {
              const f = e.target.files?.[0];
              e.target.value = '';
              if (!f) return;
              try {
                const topics = parseTopicsFile(await readFileText(f));
                if (!cls.topics.length) {
                  setTopics(() => topics.map((t) => newTopic(t.name, t.active)));
                  toast(`Imported ${topics.length} topic(s)`);
                } else setPending({ topics, source: f.name });
              } catch (err) {
                toast((err as Error).message, { kind: 'error' });
              }
            }}
          />
          {otherClasses.length > 0 && (
            <select
              aria-label="Copy topics from another class"
              className="rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs text-slate-700 shadow-sm"
              value=""
              onChange={(e) => {
                const src = classes.find((c) => c.id === e.target.value);
                if (!src) return;
                const topics = src.topics.map(({ name, active }) => ({ name, active }));
                if (!cls.topics.length) {
                  setTopics(() => topics.map((t) => newTopic(t.name, t.active)));
                  toast(`Copied ${topics.length} topic(s) from ${src.name}`);
                } else setPending({ topics, source: src.name });
              }}
            >
              <option value="">Copy from another class…</option>
              {otherClasses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.topics.length})
                </option>
              ))}
            </select>
          )}
        </div>
      </Card>

      <Card className="h-fit">
        <SectionTitle title="Class settings" hint="Defaults for every student in this class. You can override tone and closing for any student." />
        <div className="space-y-5">
          <label className="block">
            <span className="mb-1 block text-sm font-medium text-slate-700">Class name</span>
            <input className={inputCls} value={cls.name} onChange={(e) => update((c) => ({ ...c, name: e.target.value }))} />
          </label>

          <fieldset>
            <legend className="mb-1.5 text-sm font-medium text-slate-700">Default tone</legend>
            <div className="grid grid-cols-2 gap-2">
              {TONES.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  aria-pressed={cls.defaultTone === t.id}
                  onClick={() => update((c) => ({ ...c, defaultTone: t.id as Tone }))}
                  className={cx(
                    'rounded-xl border px-3 py-2 text-left transition-colors',
                    cls.defaultTone === t.id ? 'border-indigo-400 bg-indigo-50 ring-1 ring-indigo-400' : 'border-slate-200 hover:bg-slate-50',
                  )}
                >
                  <span className="block text-sm font-medium text-slate-800">{t.label}</span>
                  <span className="block text-xs text-slate-500">{t.hint}</span>
                </button>
              ))}
            </div>
          </fieldset>

          <label className="block">
            <span className="mb-1 block text-sm font-medium text-slate-700">Default closing</span>
            <Select
              className="w-full"
              value={cls.defaultClosing}
              onChange={(v) => update((c) => ({ ...c, defaultClosing: v as ClosingKey }))}
              options={CLOSINGS.map((c) => ({ value: c.id, label: c.label }))}
            />
          </label>

          <div>
            <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
              <label className="text-sm font-medium text-slate-700" htmlFor="limit">
                Length limit
              </label>
              <div className="inline-flex rounded-lg border border-slate-300 p-0.5 text-xs" role="group" aria-label="Measure length in">
                {(['chars', 'words'] as const).map((u) => (
                  <button
                    key={u}
                    type="button"
                    aria-pressed={cls.limitUnit === u}
                    onClick={() => {
                      if (cls.limitUnit === u) return;
                      setCustomLimit(false);
                      update((c) => ({ ...c, limitUnit: u, charLimit: c.charLimit ? DEFAULT_LIMIT[u] : null }));
                    }}
                    className={cx('rounded-md px-2.5 py-1', cls.limitUnit === u ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:bg-slate-100')}
                  >
                    {u === 'chars' ? 'Characters' : 'Words'}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex gap-2">
              <Select
                id="limit"
                className="min-w-0 flex-1"
                value={limitValue}
                onChange={(v) => {
                  if (v === 'custom') {
                    setCustomLimit(true);
                    if (!cls.charLimit) update((c) => ({ ...c, charLimit: DEFAULT_LIMIT[c.limitUnit] }));
                  } else {
                    setCustomLimit(false);
                    update((c) => ({ ...c, charLimit: v ? Number(v) : null }));
                  }
                }}
                options={LIMITS[cls.limitUnit].map((l) => ({
                  value: l,
                  label: l === '' ? 'Off' : l === 'custom' ? 'Custom…' : `${l} ${cls.limitUnit === 'words' ? 'words' : 'characters'}`,
                }))}
              />
              {customLimit && (
                <input
                  type="number"
                  min={1}
                  step={cls.limitUnit === 'words' ? 5 : 10}
                  aria-label={`Custom limit in ${cls.limitUnit === 'words' ? 'words' : 'characters'}`}
                  className={cx(inputCls, 'w-28')}
                  value={cls.charLimit ?? ''}
                  onChange={(e) => update((c) => ({ ...c, charLimit: e.target.value ? Math.max(1, Math.floor(Number(e.target.value)) || 1) : null }))}
                  onBlur={() => {
                    if (!cls.charLimit) setCustomLimit(false);
                  }}
                />
              )}
            </div>
            {cls.charLimit ? (
              <div className="mt-3 flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-medium text-slate-700">Shorten to fit</p>
                  <p className="text-xs text-slate-500">
                    Keep every comment under {cls.charLimit} {cls.limitUnit === 'words' ? 'words' : 'characters'} by using shorter wording and fewer extra
                    details. Topics, concerns, next steps, and your notes are always kept. You can still edit any comment freely, even past the limit.
                  </p>
                </div>
                <Toggle checked={cls.autoFit} label="Shorten to fit" onChange={(v) => update((c) => ({ ...c, autoFit: v }))} />
              </div>
            ) : (
              <p className="mt-1 text-xs text-slate-500">Optional. Set a character or word limit to keep comments short enough for your report card.</p>
            )}
          </div>

          <div className="space-y-3 border-t border-slate-100 pt-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-medium text-slate-700">Opening sentence</p>
                <p className="text-xs text-slate-500">Start each comment with the topics the class has studied.</p>
              </div>
              <Toggle checked={cls.includeTopicSummary} label="Opening sentence" onChange={(v) => update((c) => ({ ...c, includeTopicSummary: v }))} />
            </div>
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-medium text-slate-700">Learning skills</p>
                <p className="text-xs text-slate-500">Show the six learning skills (E / G / S / N) in the grid and comments.</p>
              </div>
              <Toggle checked={cls.useLearningSkills} label="Learning skills" onChange={(v) => update((c) => ({ ...c, useLearningSkills: v }))} />
            </div>
          </div>
        </div>
      </Card>

      {pending && (
        <Modal
          title="Import topics"
          onClose={() => setPending(null)}
          footer={
            <>
              <Button onClick={() => setPending(null)}>Cancel</Button>
              <Button onClick={() => applyImport('replace')}>Replace current</Button>
              <Button variant="primary" onClick={() => applyImport('append')}>
                Add to list
              </Button>
            </>
          }
        >
          <p>
            Found <strong>{pending.topics.length}</strong> topic(s) in <strong>{pending.source}</strong>.
          </p>
          <ul className="mt-2 max-h-40 list-disc overflow-y-auto pl-5 text-slate-600">
            {pending.topics.map((t, i) => (
              <li key={i}>{t.name}</li>
            ))}
          </ul>
          <p className="mt-3 text-slate-500">
            <strong>Add to list</strong> keeps your current topics and skips duplicates. <strong>Replace current</strong> removes your current topics and
            their levels.
          </p>
        </Modal>
      )}
    </div>
  );
}
