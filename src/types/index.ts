export type Pronoun = 'she' | 'he' | 'they' | 'name';
export type Level = 'M' | '4' | '3' | '2' | '1' | 'R';
export type LSLevel = 'E' | 'G' | 'S' | 'N';
export type Tone = 'professional' | 'warm' | 'direct' | 'concise';
export type ClosingKey = 'ahead' | 'keepup' | 'growth' | 'help' | 'pleasure' | 'none';
export type LimitUnit = 'chars' | 'words';
export type LearningSkillId = 'resp' | 'org' | 'ind' | 'col' | 'ini' | 'sr';

export type AttendanceKey = 'consistent' | 'occasional' | 'frequent';
export type ParticipationKey = 'active' | 'listener' | 'encourage';
export type EngagementKey = 'engaged' | 'ontask' | 'redirect';

export interface Topic {
  id: string;
  name: string;
  active: boolean;
}

export interface Student {
  id: string;
  firstName: string;
  lastName: string;
  /** Name used in the comment. Falls back to firstName when empty. */
  preferredName: string;
  pronoun: Pronoun;
  levels: Record<string, Level>;
  skills: Partial<Record<LearningSkillId, LSLevel>>;
  attendance: AttendanceKey | null;
  participation: ParticipationKey | null;
  engagement: EngagementKey | null;
  closing: ClosingKey | 'default';
  tone: Tone | 'default';
  note: string;
  /** Variation seed; shuffling changes it. */
  seed: number;
  /** Manually edited comment text. null = use generated comment. */
  editedComment: string | null;
}

export interface ClassRoom {
  id: string;
  name: string;
  topics: Topic[];
  students: Student[];
  defaultTone: Tone;
  defaultClosing: ClosingKey;
  /** Length limit for comments, measured in limitUnit. */
  charLimit: number | null;
  limitUnit: LimitUnit;
  /** Shorten comments automatically to fit charLimit. */
  autoFit: boolean;
  includeTopicSummary: boolean;
  useLearningSkills: boolean;
  createdAt: number;
}

export interface Workspace {
  version: 1;
  classes: ClassRoom[];
  activeClassId: string | null;
}
