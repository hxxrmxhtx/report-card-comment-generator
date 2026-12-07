import { useState } from 'react';
import { Check, Copy, PanelLeftClose, Pencil, Plus, Sparkles, Trash2, X } from 'lucide-react';
import type { ClassRoom } from '../types';
import { cx, IconButton, inputCls } from './ui';

interface Props {
  classes: ClassRoom[];
  activeId: string | null;
  onSelect: (id: string) => void;
  onCreate: (name: string) => void;
  onRename: (id: string, name: string) => void;
  onDuplicate: (id: string) => void;
  onDelete: (id: string) => void;
  onLoadDemo: () => void;
  onCollapse: () => void;
}

export function Sidebar({ classes, activeId, onSelect, onCreate, onRename, onDuplicate, onDelete, onLoadDemo, onCollapse }: Props) {
  const [newName, setNewName] = useState('');
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const [editName, setEditName] = useState('');

  const submitNew = () => {
    if (!newName.trim()) return;
    onCreate(newName.trim());
    setNewName('');
    setAdding(false);
  };
  const submitRename = (id: string) => {
    if (editName.trim()) onRename(id, editName.trim());
    setEditing(null);
  };

  return (
    <aside className="flex h-full w-64 shrink-0 flex-col border-r border-slate-200 bg-white print:hidden">
      <div className="flex items-center justify-between px-4 pb-2 pt-4">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">My classes</h2>
        <IconButton label="Hide class list" onClick={onCollapse}>
          <PanelLeftClose size={16} />
        </IconButton>
      </div>

      <nav className="flex-1 overflow-y-auto px-2" aria-label="Classes">
        {classes.length === 0 && <p className="px-2 py-3 text-sm text-slate-500">No classes yet.</p>}
        <ul className="space-y-0.5">
          {classes.map((c) => {
            const active = c.id === activeId;
            if (editing === c.id)
              return (
                <li key={c.id} className="flex items-center gap-1 px-1 py-1">
                  <input
                    autoFocus
                    className={cx(inputCls, 'py-1')}
                    value={editName}
                    aria-label="Class name"
                    onChange={(e) => setEditName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') submitRename(c.id);
                      if (e.key === 'Escape') setEditing(null);
                    }}
                  />
                  <IconButton label="Save name" onClick={() => submitRename(c.id)}>
                    <Check size={16} />
                  </IconButton>
                </li>
              );
            return (
              <li key={c.id} className="group relative">
                <button
                  onClick={() => onSelect(c.id)}
                  aria-current={active ? 'page' : undefined}
                  className={cx(
                    'flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 pr-2 text-left text-sm transition-colors',
                    active ? 'bg-indigo-50 font-semibold text-indigo-900' : 'text-slate-700 hover:bg-slate-50',
                  )}
                >
                  <span className={cx('truncate', !c.name.trim() && 'italic text-slate-400')}>{c.name.trim() || 'Untitled class'}</span>
                  <span className={cx('shrink-0 rounded-full px-1.5 text-xs tabular-nums group-hover:opacity-0 group-focus-within:opacity-0', active ? 'bg-indigo-100 text-indigo-700' : 'bg-slate-100 text-slate-500')}>
                    {c.students.length}
                  </span>
                </button>
                <div className="absolute right-1 top-1/2 hidden -translate-y-1/2 items-center rounded-md bg-white/95 group-hover:flex group-focus-within:flex">
                  <IconButton label={`Rename ${c.name}`} className="h-7 w-7" onClick={() => { setEditing(c.id); setEditName(c.name); }}>
                    <Pencil size={14} />
                  </IconButton>
                  <IconButton label={`Duplicate ${c.name}`} className="h-7 w-7" onClick={() => onDuplicate(c.id)}>
                    <Copy size={14} />
                  </IconButton>
                  <IconButton label={`Delete ${c.name}`} className="h-7 w-7 hover:text-rose-600" onClick={() => onDelete(c.id)}>
                    <Trash2 size={14} />
                  </IconButton>
                </div>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="space-y-2 border-t border-slate-200 p-3">
        {adding ? (
          <div className="flex items-center gap-1">
            <input
              autoFocus
              className={cx(inputCls, 'py-1.5')}
              placeholder="e.g. Period 2 Math"
              aria-label="New class name"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') submitNew();
                if (e.key === 'Escape') setAdding(false);
              }}
            />
            <IconButton label="Create class" onClick={submitNew}>
              <Check size={16} />
            </IconButton>
            <IconButton label="Cancel" onClick={() => setAdding(false)}>
              <X size={16} />
            </IconButton>
          </div>
        ) : (
          <button
            onClick={() => setAdding(true)}
            className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700"
          >
            <Plus size={16} /> New class
          </button>
        )}
        <button onClick={onLoadDemo} className="flex w-full items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-700">
          <Sparkles size={14} /> Load demo class
        </button>
      </div>
    </aside>
  );
}
