import { useEffect, useRef, useState } from 'react';
import { BookOpen, Download, HelpCircle, ListChecks, MessageSquareText, PanelLeftOpen, Plus, ShieldCheck, Sparkles, Upload, Users } from 'lucide-react';
import { useWorkspace } from './state/useWorkspace';
import { Sidebar } from './components/Sidebar';
import { TopicsView } from './components/TopicsView';
import { RosterView } from './components/RosterView';
import { CommentsView, PrintView } from './components/CommentsView';
import { Button, cx, inputCls, Modal, useToast } from './components/ui';
import { demoClass } from './data/demo';
import { duplicateClass, newClass } from './utils/factories';
import { backupJson, downloadText, mergeWorkspaces, parseBackup, readFileText, today, type BackupSummary } from './utils/storage';
import type { ClassRoom } from './types';

type View = 'topics' | 'roster' | 'comments';
const VIEWS: { id: View; label: string; icon: typeof ListChecks }[] = [
  { id: 'topics', label: 'Topics & Settings', icon: ListChecks },
  { id: 'roster', label: 'Roster & Levels', icon: Users },
  { id: 'comments', label: 'Comments & Export', icon: MessageSquareText },
];

export default function App() {
  const { ws, setWs, active, updateClass, updateStudent, saveFailed } = useWorkspace();
  const toast = useToast();
  const [view, setView] = useState<View>('topics');
  const narrowQuery = '(max-width: 767px)';
  const [narrow, setNarrow] = useState(() => window.matchMedia(narrowQuery).matches);
  const [sidebarOpen, setSidebarOpen] = useState(() => !window.matchMedia(narrowQuery).matches);
  useEffect(() => {
    const mq = window.matchMedia(narrowQuery);
    const on = () => {
      setNarrow(mq.matches);
      setSidebarOpen(!mq.matches);
    };
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  /** On phones the class list is a drawer: close it after choosing. */
  const closeIfNarrow = () => narrow && setSidebarOpen(false);
  const [restore, setRestore] = useState<BackupSummary | null>(null);
  const [showHelp, setShowHelp] = useState(false);
  const restoreRef = useRef<HTMLInputElement>(null);

  const select = (id: string) => {
    setWs((w) => ({ ...w, activeClassId: id }));
    closeIfNarrow();
  };
  const addClass = (c: ClassRoom, goTo: View = 'topics') => {
    setWs((w) => ({ ...w, classes: [...w.classes, c], activeClassId: c.id }));
    setView(goTo);
    closeIfNarrow();
  };

  const deleteClass = (id: string) => {
    const c = ws.classes.find((x) => x.id === id);
    if (!c) return;
    if (!confirm(`Delete "${c.name}" and its ${c.students.length} student(s)? This removes it from this browser.`)) return;
    const before = ws;
    setWs((w) => {
      const classes = w.classes.filter((x) => x.id !== id);
      return { ...w, classes, activeClassId: w.activeClassId === id ? classes[0]?.id ?? null : w.activeClassId };
    });
    toast(`Deleted ${c.name}`, { action: { label: 'Undo', run: () => setWs(before) } });
  };

  const backup = () => {
    downloadText(`ReportComments_Backup_${today()}.json`, backupJson(ws));
    toast('Backup downloaded. Keep it somewhere safe, like your school drive.');
  };

  const update = (fn: (c: ClassRoom) => ClassRoom) => active && updateClass(active.id, fn);
  const updateSt = (sid: string, fn: Parameters<typeof updateStudent>[2]) => active && updateStudent(active.id, sid, fn);

  return (
    <div className="flex h-screen flex-col bg-slate-50 text-slate-800 print:block print:h-auto print:bg-white">
      {/* ---------- Top bar ---------- */}
      <header className="flex flex-wrap items-center gap-3 border-b border-slate-200 bg-white px-4 py-2.5 print:hidden">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white">
            <BookOpen size={17} />
          </div>
          <div className="leading-tight">
            <h1 className="text-[15px] font-semibold text-slate-900">Report Card Comments</h1>
            <p className="text-[11px] text-slate-500">Free comment generator for teachers</p>
          </div>
        </div>
        <span
          className="ml-1 hidden items-center gap-1.5 rounded-full bg-teal-50 px-2.5 py-1 text-xs font-medium text-teal-800 md:inline-flex"
          title="There are no accounts and no servers. Everything you type is saved only in this browser on this computer."
        >
          <ShieldCheck size={14} /> 100% Local: student data never leaves your browser
        </span>
        {saveFailed && <span className="rounded-full bg-rose-100 px-2.5 py-1 text-xs font-medium text-rose-700">Couldn't save. Download a backup now.</span>}
        <div className="ml-auto flex items-center gap-2">
          <Button size="sm" onClick={backup} disabled={!ws.classes.length} title="Download all your classes as a .json file">
            <Download size={14} /> Backup
          </Button>
          <Button size="sm" onClick={() => restoreRef.current?.click()} title="Load classes from a backup file">
            <Upload size={14} /> Restore
          </Button>
          <button
            className="flex h-8 w-8 items-center justify-center rounded-full text-slate-500 hover:bg-slate-100"
            aria-label="About saving and backups"
            title="About saving and backups"
            onClick={() => setShowHelp(true)}
          >
            <HelpCircle size={17} />
          </button>
          <input
            ref={restoreRef}
            type="file"
            accept=".json,application/json"
            className="hidden"
            onChange={async (e) => {
              const f = e.target.files?.[0];
              e.target.value = '';
              if (!f) return;
              try {
                setRestore(parseBackup(await readFileText(f)));
              } catch (err) {
                toast((err as Error).message, { kind: 'error' });
              }
            }}
          />
        </div>
      </header>

      <div className="flex min-h-0 flex-1 print:block">
        {sidebarOpen && narrow && (
          <div className="fixed inset-0 z-30 bg-slate-900/40 print:hidden" onClick={() => setSidebarOpen(false)} aria-hidden />
        )}
        {sidebarOpen && (
          <div className={narrow ? 'fixed inset-y-0 left-0 z-40 shadow-2xl print:hidden' : 'contents'}>
          <Sidebar
            classes={ws.classes}
            activeId={active?.id ?? null}
            onSelect={select}
            onCreate={(name) => addClass(newClass(name))}
            onRename={(id, name) => updateClass(id, (c) => ({ ...c, name }))}
            onDuplicate={(id) => {
              const c = ws.classes.find((x) => x.id === id);
              if (c) {
                addClass(duplicateClass(c, `${c.name} (copy)`), view);
                toast(`Duplicated ${c.name}`);
              }
            }}
            onDelete={deleteClass}
            onLoadDemo={() => addClass(demoClass(), 'comments')}
            onCollapse={() => setSidebarOpen(false)}
          />
          </div>
        )}

        <main className="min-w-0 flex-1 overflow-y-auto print:overflow-visible">
          {!active ? (
            <Welcome onCreate={(name) => addClass(newClass(name))} onDemo={() => addClass(demoClass(), 'comments')} />
          ) : (
            <div className="mx-auto max-w-[1400px] px-4 pb-16 pt-4 sm:px-6 print:hidden">
              <div className="mb-4 flex flex-wrap items-center gap-3">
                {!sidebarOpen && (
                  <Button size="sm" variant={narrow ? 'secondary' : 'ghost'} onClick={() => setSidebarOpen(true)}>
                    <PanelLeftOpen size={16} /> Classes
                  </Button>
                )}
                <h2 className="mr-2 truncate text-xl font-semibold text-slate-900">{active.name.trim() || 'Untitled class'}</h2>
                <nav className="flex rounded-xl border border-slate-200 bg-white p-1 shadow-sm" aria-label="Views">
                  {VIEWS.map(({ id, label, icon: Icon }) => (
                    <button
                      key={id}
                      aria-current={view === id ? 'page' : undefined}
                      aria-label={label}
                      title={label}
                      onClick={() => setView(id)}
                      className={cx(
                        'flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors',
                        view === id ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100',
                      )}
                    >
                      <Icon size={15} /> <span className="hidden sm:inline">{label}</span>
                    </button>
                  ))}
                </nav>
                <span className="ml-auto text-xs text-slate-500">
                  {active.topics.filter((t) => t.active).length} topics · {active.students.length} students
                </span>
              </div>

              {view === 'topics' && <TopicsView key={active.id} cls={active} classes={ws.classes} update={update} />}
              {view === 'roster' && <RosterView key={active.id} cls={active} update={update} updateStudent={updateSt} goToTopics={() => setView('topics')} />}
              {view === 'comments' && <CommentsView key={active.id} cls={active} update={update} updateStudent={updateSt} goToRoster={() => setView('roster')} />}

              <p className="mt-10 flex items-center justify-center gap-1.5 text-xs text-slate-400">
                <ShieldCheck size={13} /> Saved automatically in this browser only. Use Backup to move your classes to another computer.
              </p>
            </div>
          )}
          {active && <PrintView cls={active} />}
        </main>
      </div>

      {restore && (
        <Modal
          title="Restore from backup"
          onClose={() => setRestore(null)}
          footer={
            <>
              <Button onClick={() => setRestore(null)}>Cancel</Button>
              {ws.classes.length > 0 && (
                <Button
                  onClick={() => {
                    setWs((w) => mergeWorkspaces(w, restore.workspace));
                    toast(`Added ${restore.classCount} class(es) from backup`);
                    setRestore(null);
                  }}
                >
                  Add to my classes
                </Button>
              )}
              <Button
                variant="primary"
                onClick={() => {
                  const before = ws;
                  setWs(restore.workspace);
                  toast('Backup restored', { action: { label: 'Undo', run: () => setWs(before) } });
                  setRestore(null);
                }}
              >
                {ws.classes.length ? 'Replace everything' : 'Restore'}
              </Button>
            </>
          }
        >
          <p>
            This backup contains <strong>{restore.classCount}</strong> class{restore.classCount === 1 ? '' : 'es'} and{' '}
            <strong>{restore.studentCount}</strong> student{restore.studentCount === 1 ? '' : 's'}
            {restore.exportedAt ? `, saved ${new Date(restore.exportedAt).toLocaleString()}` : ''}.
          </p>
          <ul className="mt-2 list-disc pl-5 text-slate-600">
            {restore.workspace.classes.map((c) => (
              <li key={c.id}>
                {c.name} ({c.students.length} students)
              </li>
            ))}
          </ul>
          {ws.classes.length > 0 && (
            <p className="mt-3 text-slate-500">
              <strong>Add to my classes</strong> keeps what you have now. <strong>Replace everything</strong> swaps your current {ws.classes.length}{' '}
              class(es) for the backup.
            </p>
          )}
        </Modal>
      )}

      {showHelp && (
        <Modal title="Where is my work saved?" onClose={() => setShowHelp(false)} footer={<Button variant="primary" onClick={() => setShowHelp(false)}>Got it</Button>}>
          <div className="space-y-2.5">
            <p>
              Everything saves automatically <strong>in this browser on this computer</strong>. Nothing is uploaded, and there are no accounts. Student names
              and marks never leave your device.
            </p>
            <p>
              That also means your classes won't appear on your other computers, and clearing your browser data will erase them. Use{' '}
              <strong>Backup</strong> to download a file of all your classes, and <strong>Restore</strong> to load it at home, at school, or after
              clearing your browser.
            </p>
            <p className="text-slate-500">Tip: download a backup before report card deadlines and keep it on your school drive.</p>
          </div>
        </Modal>
      )}
    </div>
  );
}

function Welcome({ onCreate, onDemo }: { onCreate: (name: string) => void; onDemo: () => void }) {
  const [name, setName] = useState('');
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-6 py-20 text-center">
      <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-700">
        <MessageSquareText size={28} />
      </div>
      <h2 className="text-2xl font-semibold text-slate-900">Write a whole class of report card comments in minutes</h2>
      <p className="mt-2 text-slate-600">
        Add a class, list what you've taught, enter levels, and each student's comment writes itself. Then copy it or export it to Excel.
      </p>
      <form
        className="mt-8 flex w-full max-w-md gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          if (name.trim()) onCreate(name.trim());
        }}
      >
        <input className={inputCls} placeholder="Name your first class, e.g. Period 2 Math" aria-label="Class name" value={name} onChange={(e) => setName(e.target.value)} />
        <Button type="submit" variant="primary" disabled={!name.trim()}>
          <Plus size={16} /> Create
        </Button>
      </form>
      <button onClick={onDemo} className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-indigo-600 hover:text-indigo-800">
        <Sparkles size={15} /> Or load a demo class to look around first
      </button>
      <p className="mt-12 inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-3 py-1.5 text-xs font-medium text-teal-800">
        <ShieldCheck size={14} /> 100% Local: student data never leaves your browser
      </p>
    </div>
  );
}
