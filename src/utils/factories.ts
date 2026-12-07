import type { ClassRoom, Student, Topic, Workspace } from '../types';

export const uid = () =>
  (typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2) + Date.now().toString(36)
  ).slice(0, 12);

export function newTopic(name: string, active = true): Topic {
  return { id: uid(), name: name.trim(), active };
}

export function newStudent(partial: Partial<Student> = {}, seed = 0): Student {
  return {
    id: uid(),
    firstName: '',
    lastName: '',
    preferredName: '',
    pronoun: 'name',
    levels: {},
    skills: {},
    attendance: null,
    participation: null,
    engagement: null,
    closing: 'default',
    tone: 'default',
    note: '',
    seed,
    editedComment: null,
    ...partial,
  };
}

export function newClass(name: string): ClassRoom {
  return {
    id: uid(),
    name: name.trim() || 'Untitled class',
    topics: [],
    students: [],
    defaultTone: 'professional',
    defaultClosing: 'ahead',
    charLimit: null,
    limitUnit: 'chars',
    autoFit: true,
    includeTopicSummary: false,
    useLearningSkills: true,
    createdAt: Date.now(),
  };
}

/** Deep copy with fresh ids (topic ids are remapped inside student levels). */
export function duplicateClass(c: ClassRoom, name: string): ClassRoom {
  const topicMap = new Map<string, string>();
  const topics = c.topics.map((t) => {
    const id = uid();
    topicMap.set(t.id, id);
    return { ...t, id };
  });
  const students = c.students.map((s) => ({
    ...s,
    id: uid(),
    levels: Object.fromEntries(
      Object.entries(s.levels).flatMap(([k, v]) => (topicMap.has(k) ? [[topicMap.get(k)!, v]] : [])),
    ),
    skills: { ...s.skills },
  }));
  return { ...c, id: uid(), name, topics, students, createdAt: Date.now() };
}

/** Next seed for a new student so neighbours start with different wording. */
export const nextSeed = (c: ClassRoom) =>
  c.students.length ? Math.max(...c.students.map((s) => s.seed)) + 1 : 0;

export const emptyWorkspace = (): Workspace => ({ version: 1, classes: [], activeClassId: null });
