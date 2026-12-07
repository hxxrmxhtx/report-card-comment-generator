import type {
  AttendanceKey,
  ClassRoom,
  ClosingKey,
  EngagementKey,
  LearningSkillId,
  Level,
  LSLevel,
  ParticipationKey,
  Pronoun,
  Student,
  Tone,
  Topic,
  Workspace,
} from '../types';
import { emptyWorkspace, uid } from './factories';

const KEY = 'rccg.workspace.v1';
export const APP_ID = 'report-card-comment-generator';

const PRONOUNS: Pronoun[] = ['she', 'he', 'they', 'name'];
const LEVELS: Level[] = ['M', '4', '3', '2', '1', 'R'];
const LSL: LSLevel[] = ['E', 'G', 'S', 'N'];
const TONES: Tone[] = ['professional', 'warm', 'direct', 'concise'];
const CLOSINGS: ClosingKey[] = ['ahead', 'keepup', 'growth', 'help', 'pleasure', 'none'];
const SKILL_IDS: LearningSkillId[] = ['resp', 'org', 'ind', 'col', 'ini', 'sr'];
const ATT: AttendanceKey[] = ['consistent', 'occasional', 'frequent'];
const PART: ParticipationKey[] = ['active', 'listener', 'encourage'];
const ENG: EngagementKey[] = ['engaged', 'ontask', 'redirect'];

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v);
const str = (v: unknown, fallback = '') => (typeof v === 'string' ? v : fallback);
const oneOf = <T extends string>(v: unknown, list: readonly T[], fallback: T): T =>
  list.includes(v as T) ? (v as T) : fallback;
const oneOfOrNull = <T extends string>(v: unknown, list: readonly T[]): T | null =>
  list.includes(v as T) ? (v as T) : null;

function cleanTopic(raw: unknown): Topic | null {
  if (!isObj(raw)) return null;
  const name = str(raw.name).trim();
  if (!name) return null;
  return { id: str(raw.id) || uid(), name, active: raw.active !== false };
}

function cleanStudent(raw: unknown, topicIds: Set<string>, i: number): Student | null {
  if (!isObj(raw)) return null;
  const levels: Record<string, Level> = {};
  if (isObj(raw.levels))
    for (const [k, v] of Object.entries(raw.levels)) if (topicIds.has(k) && LEVELS.includes(v as Level)) levels[k] = v as Level;
  const skills: Partial<Record<LearningSkillId, LSLevel>> = {};
  if (isObj(raw.skills))
    for (const [k, v] of Object.entries(raw.skills))
      if (SKILL_IDS.includes(k as LearningSkillId) && LSL.includes(v as LSLevel)) skills[k as LearningSkillId] = v as LSLevel;
  const firstName = str(raw.firstName).trim();
  const lastName = str(raw.lastName).trim();
  if (!firstName && !lastName) return null;
  return {
    id: str(raw.id) || uid(),
    firstName,
    lastName,
    preferredName: str(raw.preferredName).trim(),
    pronoun: oneOf(raw.pronoun, PRONOUNS, 'name'),
    levels,
    skills,
    attendance: oneOfOrNull(raw.attendance, ATT),
    participation: oneOfOrNull(raw.participation, PART),
    engagement: oneOfOrNull(raw.engagement, ENG),
    closing: raw.closing === 'default' ? 'default' : oneOf(raw.closing, CLOSINGS, 'ahead'),
    tone: raw.tone === 'default' ? 'default' : oneOf(raw.tone, TONES, 'professional'),
    note: str(raw.note),
    seed: typeof raw.seed === 'number' && Number.isFinite(raw.seed) ? Math.abs(Math.floor(raw.seed)) : i,
    editedComment: typeof raw.editedComment === 'string' ? raw.editedComment : null,
  };
}

function cleanClass(raw: unknown): ClassRoom | null {
  if (!isObj(raw)) return null;
  const topics = (Array.isArray(raw.topics) ? raw.topics : []).map(cleanTopic).filter((t): t is Topic => !!t);
  const ids = new Set(topics.map((t) => t.id));
  const students = (Array.isArray(raw.students) ? raw.students : [])
    .map((s, i) => cleanStudent(s, ids, i))
    .filter((s): s is Student => !!s);
  const limit = typeof raw.charLimit === 'number' && raw.charLimit > 0 ? Math.floor(raw.charLimit) : null;
  return {
    id: str(raw.id) || uid(),
    name: str(raw.name).trim() || 'Untitled class',
    topics,
    students,
    defaultTone: oneOf(raw.defaultTone, TONES, 'professional'),
    defaultClosing: oneOf(raw.defaultClosing, CLOSINGS, 'ahead'),
    charLimit: limit,
    limitUnit: raw.limitUnit === 'words' ? 'words' : 'chars',
    autoFit: raw.autoFit !== false,
    includeTopicSummary: raw.includeTopicSummary !== false,
    useLearningSkills: raw.useLearningSkills !== false,
    createdAt: typeof raw.createdAt === 'number' ? raw.createdAt : Date.now(),
  };
}

/** Validate and repair anything that claims to be a workspace. Throws a friendly error. */
export function sanitizeWorkspace(raw: unknown): Workspace {
  if (!isObj(raw) || !Array.isArray(raw.classes)) throw new Error('This file does not contain any classes.');
  const classes = raw.classes.map(cleanClass).filter((c): c is ClassRoom => !!c);
  const active = str(raw.activeClassId);
  return {
    version: 1,
    classes,
    activeClassId: classes.some((c) => c.id === active) ? active : classes[0]?.id ?? null,
  };
}

export function loadWorkspace(): Workspace {
  try {
    const text = localStorage.getItem(KEY);
    if (!text) return emptyWorkspace();
    return sanitizeWorkspace(JSON.parse(text));
  } catch {
    return emptyWorkspace();
  }
}

export function saveWorkspace(ws: Workspace): boolean {
  try {
    localStorage.setItem(KEY, JSON.stringify(ws));
    return true;
  } catch {
    return false;
  }
}

/* ---------------- Backup / restore ---------------- */

export function backupJson(ws: Workspace): string {
  return JSON.stringify({ app: APP_ID, type: 'backup', version: 1, exportedAt: new Date().toISOString(), workspace: ws }, null, 2);
}

export interface BackupSummary {
  workspace: Workspace;
  classCount: number;
  studentCount: number;
  exportedAt: string | null;
}

export function parseBackup(text: string): BackupSummary {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    throw new Error("This file isn't a valid backup. Choose a .json file saved with the Backup button.");
  }
  if (isObj(raw) && raw.type === 'topics') throw new Error('This is a topic list, not a full backup. Import it from the Topics tab instead.');
  const inner = isObj(raw) && isObj(raw.workspace) ? raw.workspace : raw;
  const workspace = sanitizeWorkspace(inner);
  if (!workspace.classes.length) throw new Error('No classes were found in this backup file.');
  return {
    workspace,
    classCount: workspace.classes.length,
    studentCount: workspace.classes.reduce((n, c) => n + c.students.length, 0),
    exportedAt: isObj(raw) && typeof raw.exportedAt === 'string' ? raw.exportedAt : null,
  };
}

/** Add classes from a backup alongside existing ones (ids made unique). */
export function mergeWorkspaces(current: Workspace, incoming: Workspace): Workspace {
  const existing = new Set(current.classes.map((c) => c.id));
  const names = new Set(current.classes.map((c) => c.name));
  const added = incoming.classes.map((c) => {
    let name = c.name;
    if (names.has(name)) name = `${name} (restored)`;
    return { ...c, id: existing.has(c.id) ? uid() : c.id, name };
  });
  const classes = [...current.classes, ...added];
  return { version: 1, classes, activeClassId: current.activeClassId ?? classes[0]?.id ?? null };
}

/* ---------------- File helpers ---------------- */

export function downloadText(filename: string, text: string, type = 'application/json') {
  const blob = new Blob([text], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export const readFileText = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result ?? ''));
    r.onerror = () => reject(new Error('Could not read that file.'));
    r.readAsText(file);
  });

export const safeFileName = (s: string) => s.replace(/[^\w\- ]+/g, '').trim().replace(/\s+/g, '_') || 'Class';

export const today = () => {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};
