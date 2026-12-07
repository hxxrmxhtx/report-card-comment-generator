import type { ClassRoom, ClosingKey, Student, Tone } from '../types';
import {
  ACHIEVEMENT,
  ATTENDANCE,
  BANDS,
  CLOSING_TEXT,
  ENGAGEMENT,
  LEARNING_SKILLS,
  LEVEL_INFO,
  LS_NEXT,
  LS_STRENGTHS,
  OPENING,
  PARTICIPATION,
  type Band,
} from '../data/templates';
import { createContext, oxfordJoin, polish, render, sanitizeText, tidySentence, type Template } from './grammar';

export interface GeneratedComment {
  text: string;
  /** True when the student has nothing to write about yet. */
  empty: boolean;
  tone: Tone;
  closing: ClosingKey;
  /** True when wording was shortened to fit the class character limit. */
  shortened: boolean;
}

/** Offsets so each part of a comment uses a different variant for the same seed. */
const OFFSET = {
  opening: 0,
  strong: 1,
  solid: 2,
  developing: 3,
  support: 4,
  lsStrength: 5,
  lsNext: 6,
  attendance: 7,
  participation: 8,
  engagement: 9,
  closing: 10,
} as const;

export const MAX_STRENGTHS = 3;
export const MAX_NEXT_STEPS = 2;

export function pick<T>(arr: T[], seed: number, offset: number): T {
  const n = arr.length;
  const i = (((seed + offset) % n) + n) % n;
  return arr[i];
}

export const displayName = (s: Student) =>
  (s.preferredName || s.firstName || s.lastName || 'This student').trim();

export const fullName = (s: Student) => [s.firstName, s.lastName].filter(Boolean).join(' ').trim() || 'Unnamed student';

export const resolveTone = (c: ClassRoom, s: Student): Tone => (s.tone === 'default' ? c.defaultTone : s.tone);
export const resolveClosing = (c: ClassRoom, s: Student): ClosingKey =>
  s.closing === 'default' ? c.defaultClosing : s.closing;

export const activeTopics = (c: ClassRoom) => c.topics.filter((t) => t.active && t.name.trim());

export interface GenerateOptions {
  /** Throw on any template problem (used by tests). */
  strict?: boolean;
  /** Ignore the class character limit (used by tests). */
  ignoreLimit?: boolean;
}

/** Parts of a comment, in the order they switch to concise wording when squeezing. */
type Part = 'engagement' | 'participation' | 'attendance' | 'closing' | 'lsNext' | 'lsStrength' | 'opening' | Band;
const CONCISE_ORDER: Part[] = ['engagement', 'participation', 'attendance', 'closing', 'lsNext', 'lsStrength', 'support', 'developing', 'solid', 'strong'];

/** How hard to squeeze a comment. Each step keeps everything the teacher must say. */
interface Plan {
  /** 0 = seeded wording, 1 = one of the two shortest (seeded), 2 = the shortest. */
  shortest: 0 | 1 | 2;
  /** Which mix of short variants to try (for shortest = 1). */
  mix?: number;
  opening: boolean;
  maxStrengths: number;
  maxNexts: number;
  /** How many parts (from CONCISE_ORDER) use concise wording. */
  concise: number;
  closing: boolean;
  positiveApe: boolean;
}

const FULL: Plan = { shortest: 0, opening: true, maxStrengths: MAX_STRENGTHS, maxNexts: MAX_NEXT_STEPS, concise: 0, closing: true, positiveApe: true };

/**
 * Ways to shorten an over-limit comment, gentlest first: shortest wording in the
 * chosen tone, no opening, fewer learning-skill details, then concise wording one
 * part at a time, then dropping the closing and positive extras. Levels, concerns,
 * at least one next step and the teacher's note are never removed, and sentences
 * are never cut off part-way.
 */
const base = { opening: false, maxStrengths: 1, maxNexts: 1 };
const LEVELS_OF_SQUEEZE: Partial<Plan>[] = [
  {},
  { opening: false },
  { opening: false, maxStrengths: 2, maxNexts: 1 },
  base,
  ...CONCISE_ORDER.map((_, i) => ({ ...base, concise: i + 1 })),
  { ...base, concise: CONCISE_ORDER.length, closing: false },
  { ...base, concise: CONCISE_ORDER.length, closing: false, maxStrengths: 0 },
  { ...base, concise: CONCISE_ORDER.length, closing: false, maxStrengths: 0, positiveApe: false },
];
/**
 * Each level is tried with the student's own (shuffleable) wording first, then
 * a seeded pick between the two shortest variants, then the very shortest, so
 * Shuffle still changes the wording of comments that were shortened to fit.
 */
const MIXES = 6;
const SQUEEZE: Partial<Plan>[] = LEVELS_OF_SQUEEZE.flatMap((l, i) => [
  ...(i > 0 ? [{ ...l, shortest: 0 as const }] : []),
  ...Array.from({ length: MIXES }, (_, mix) => ({ ...l, shortest: 1 as const, mix })),
  { ...l, shortest: 2 as const },
]);

export function generateComment(c: ClassRoom, s: Student, opts: GenerateOptions = {}): GeneratedComment {
  const first = build(c, s, FULL, opts);
  const limit = c.charLimit;
  if (opts.ignoreLimit || !limit || !c.autoFit || first.empty || first.text.length <= limit) return first;
  let last = first;
  for (const step of SQUEEZE) {
    last = build(c, s, { ...FULL, ...step }, opts);
    if (last.text.length <= limit) break;
  }
  return { ...last, shortened: true };
}

function build(c: ClassRoom, s: Student, plan: Plan, opts: GenerateOptions): GeneratedComment {
  const baseTone = resolveTone(c, s);
  const conciseParts = new Set(CONCISE_ORDER.slice(0, plan.concise));
  /** Tone used for one part of the comment. */
  const T = (part: Part): Tone => (conciseParts.has(part) ? 'concise' : baseTone);
  const tone = baseTone;
  const closing = resolveClosing(c, s);
  const ctx = createContext(displayName(s), s.pronoun, opts.strict);
  const seed = s.seed;
  const out: string[] = [];
  const say = (t: Template, vars: Record<string, string> = {}) => out.push(render(t, ctx, vars));
  /** Pick a variant: the seeded one normally, or the shortest when squeezing. */
  const choose = (arr: Template[], offset: number, vars: Record<string, string> = {}): Template => {
    if (plan.shortest === 0) return pick(arr, seed, offset);
    const byLength = arr
      .map((t, i) => ({ t, i, len: render(t, { ...ctx }, vars).length }))
      .sort((a, b) => a.len - b.len || a.i - b.i);
    if (plan.shortest === 2 || byLength.length < 2) return byLength[0].t;
    // Each mix lets a different subset of parts use their second-shortest
    // variant, chosen by the seed, so shuffling still varies tight comments.
    const mix = plan.mix ?? 0;
    const useSeed = mix === 0 || ((seed + offset * 3 + mix) % 2 === 0 && mix % 2 === 1) || ((offset + mix) % 3 === 0 && mix % 2 === 0);
    return useSeed ? pick(byLength.slice(0, 2), seed, offset).t : byLength[0].t;
  };
  const sayPick = (arr: Template[], offset: number, vars: Record<string, string> = {}) => say(choose(arr, offset, vars), vars);

  const topics = activeTopics(c);

  // ---- Achievement, grouped by band --------------------------------
  const groups: Record<Band, string[]> = { strong: [], solid: [], developing: [], support: [] };
  for (const t of topics) {
    const lv = s.levels[t.id];
    if (lv) groups[LEVEL_INFO[lv].band].push(sanitizeText(t.name));
  }
  const hasLevels = BANDS.some((b) => groups[b].length > 0);

  // ---- Learning skills --------------------------------------------
  const strengthsE: typeof LEARNING_SKILLS = [];
  const strengthsG: typeof LEARNING_SKILLS = [];
  const nextN: typeof LEARNING_SKILLS = [];
  const nextS: typeof LEARNING_SKILLS = [];
  if (c.useLearningSkills) {
    for (const ls of LEARNING_SKILLS) {
      const v = s.skills[ls.id];
      if (v === 'E') strengthsE.push(ls);
      else if (v === 'G') strengthsG.push(ls);
      else if (v === 'N') nextN.push(ls);
      else if (v === 'S') nextS.push(ls);
    }
  }
  // Keep comments readable: mention the top 3 strengths (E before G) and the
  // 2 most important next steps (N before S).
  const strengthSkills = [...strengthsE, ...strengthsG].slice(0, plan.maxStrengths);
  const strengths = strengthSkills.map((l) => (s.skills[l.id] === 'E' ? l.E : l.G));
  const strengthNouns = strengthSkills.map((l) => l.noun);
  const nexts = [...nextN, ...nextS].slice(0, plan.maxNexts);

  const note = s.note.trim();
  const hasApe = Boolean(s.attendance || s.participation || s.engagement);
  const hasSkills = [...strengthsE, ...strengthsG, ...nextN, ...nextS].length > 0;
  const hasContent = hasLevels || hasSkills || hasApe || note.length > 0;

  if (!hasContent) {
    return {
      text: `Add levels, learning skills, or a note for ${displayName(s)} to build a comment.`,
      empty: true,
      tone,
      closing,
      shortened: false,
    };
  }

  // ---- Opening -------------------------------------------------------
  if (plan.opening && c.includeTopicSummary && topics.length > 0) {
    sayPick(OPENING[T('opening')], OFFSET.opening, {
      list: oxfordJoin(topics.map((t) => sanitizeText(t.name))),
    });
  }

  // ---- Achievement ---------------------------------------------------
  for (const band of BANDS) {
    const names = groups[band];
    if (!names.length) continue;
    const many = names.length > 1;
    sayPick(ACHIEVEMENT[T(band)][band], OFFSET[band], {
      list: oxfordJoin(names),
      area: many ? 'these areas' : 'this area',
      Area: many ? 'These areas' : 'This area',
    });
  }

  // ---- Learning skills ----------------------------------------------
  if (strengths.length) {
    sayPick(LS_STRENGTHS[T('lsStrength')], OFFSET.lsStrength, {
      strengths: oxfordJoin(strengths),
      skills: oxfordJoin(strengthNouns),
    });
  }
  if (nexts.length) {
    const phrases = T('lsNext') === 'concise' ? nexts.map((l) => l.short) : nexts.map((l) => (s.skills[l.id] === 'N' ? l.N : l.S));
    sayPick(LS_NEXT[T('lsNext')], OFFSET.lsNext, { nexts: oxfordJoin(phrases) });
  }

  // ---- Attendance, participation & engagement -----------------------
  // When squeezing hard, positive notes go before concerns do.
  const keep = (concern: boolean) => plan.positiveApe || concern;
  if (s.attendance && keep(s.attendance !== 'consistent')) sayPick(ATTENDANCE[T('attendance')][s.attendance], OFFSET.attendance);
  if (s.participation && keep(s.participation === 'encourage')) sayPick(PARTICIPATION[T('participation')][s.participation], OFFSET.participation);
  if (s.engagement && keep(s.engagement === 'redirect')) sayPick(ENGAGEMENT[T('engagement')][s.engagement], OFFSET.engagement);

  // ---- Personal note -------------------------------------------------
  if (note) out.push(tidySentence(note));

  // ---- Closing ------------------------------------------------------
  if (plan.closing && closing !== 'none') sayPick(CLOSING_TEXT[T('closing')][closing], OFFSET.closing);

  return { text: polish(out.join(' ')), empty: false, tone, closing, shortened: false };
}

/** The text that will be exported: a manual edit wins over the generated comment. */
export function finalComment(c: ClassRoom, s: Student): string {
  if (s.editedComment !== null) return s.editedComment;
  const g = generateComment(c, s);
  return g.empty ? '' : g.text;
}
