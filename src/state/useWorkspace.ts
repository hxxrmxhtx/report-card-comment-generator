import { useCallback, useEffect, useRef, useState } from 'react';
import type { ClassRoom, Student, Workspace } from '../types';
import { loadWorkspace, saveWorkspace } from '../utils/storage';

export function useWorkspace() {
  const [ws, setWs] = useState<Workspace>(() => loadWorkspace());
  const [saveFailed, setSaveFailed] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  // Save shortly after every change, and immediately when the tab is hidden/closed.
  useEffect(() => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setSaveFailed(!saveWorkspace(ws)), 250);
    const flush = () => saveWorkspace(ws);
    window.addEventListener('beforeunload', flush);
    window.addEventListener('pagehide', flush);
    return () => {
      window.removeEventListener('beforeunload', flush);
      window.removeEventListener('pagehide', flush);
    };
  }, [ws]);

  const updateClass = useCallback((classId: string, fn: (c: ClassRoom) => ClassRoom) => {
    setWs((w) => ({ ...w, classes: w.classes.map((c) => (c.id === classId ? fn(c) : c)) }));
  }, []);

  const updateStudent = useCallback(
    (classId: string, studentId: string, fn: (s: Student) => Student) => {
      updateClass(classId, (c) => ({ ...c, students: c.students.map((s) => (s.id === studentId ? fn(s) : s)) }));
    },
    [updateClass],
  );

  const active = ws.classes.find((c) => c.id === ws.activeClassId) ?? ws.classes[0] ?? null;

  return { ws, setWs, active, updateClass, updateStudent, saveFailed };
}

export type WorkspaceApi = ReturnType<typeof useWorkspace>;
