import { describe, expect, it } from 'vitest';
import { generateComment } from '../commentGenerator';
import { demoClass } from '../../data/demo';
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
} from '../../types';
import { PRONOUN_WORDS, agreementError } from './testUtils';

const TONES: Tone[] = ['professional', 'warm', 'direct', 'concise'];
const PRONOUNS: Pronoun[] = ['she', 'he', 'they', 'name'];
const CLOSINGS: ClosingKey[] = ['ahead', 'keepup', 'growth', 'help', 'pleasure', 'none'];
const LEVELS: (Level | undefined)[] = ['M', '4', '3', '2', '1', 'R', undefined];
const LS: (LSLevel | undefined)[] = ['E', 'G', 'S', 'N', undefined];
const ATT: (AttendanceKey | null)[] = ['consistent', 'occasional', 'frequent', null];
const PART: (ParticipationKey | null)[] = ['active', 'listener', 'encourage', null];
const ENG: (EngagementKey | null)[] = ['engaged', 'ontask', 'redirect', null];
const SKILLS: LearningSkillId[] = ['resp', 'org', 'ind', 'col', 'ini', 'sr'];

const cls = (over: Partial<ClassRoom> = {}): ClassRoom => ({
  id: 'c',
  name: 'Test',
  topics: [
    { id: 't1', name: 'solving equations', active: true },
    { id: 't2', name: 'persuasive writing', active: true },
    { id: 't3', name: 'lab safety', active: true },
    { id: 't4', name: 'map skills', active: true },
    { id: 't5', name: 'hidden topic', active: false },
  ],
  students: [],
  defaultTone: 'professional',
  defaultClosing: 'ahead',
  charLimit: null,
  limitUnit: 'chars',
  autoFit: true,
  includeTopicSummary: true,
  useLearningSkills: true,
  createdAt: 0,
  ...over,
});

const student = (over: Partial<Student> = {}): Student => ({
  id: 's',
  firstName: 'Jordan',
  lastName: 'Lee',
  preferredName: '',
  pronoun: 'she',
  levels: {},
  skills: {},
  attendance: null,
  participation: null,
  engagement: null,
  closing: 'default',
  tone: 'default',
  note: '',
  seed: 0,
  editedComment: null,
  ...over,
});

/** Small deterministic random generator so the test is repeatable. */
function rng(seed: number) {
  let x = seed >>> 0;
  return () => {
    x = (x * 1664525 + 1013904223) >>> 0;
    return x / 2 ** 32;
  };
}

function check(text: string, pronoun: Pronoun, label: string) {
  expect(text, label).not.toMatch(/[{}]/);
  expect(text, label).not.toMatch(/ {2}|\s[,.;:!?]|\.\.|,,/);
  expect(text, label).toMatch(/[.!?]$/);
  // every sentence starts with a capital letter
  for (const sentence of text.split(/(?<=[.!?])\s+/)) expect(sentence.charAt(0), `${label}: "${sentence}"`).toMatch(/[A-Z]/);
  if (pronoun === 'name') expect(text, label).not.toMatch(PRONOUN_WORDS);
  expect(agreementError(text, pronoun, 'Jordan'), `${label}: ${text}`).toBeNull();
  // "Name only" mode should never produce a possessive like "Jordan pushed Jordan's"
  if (pronoun === 'name') expect(text, label).not.toMatch(/Jordan\b[^.!?]*\bJordan's/);
}

describe('generateComment', () => {
  it('returns an empty-state message when nothing is entered', () => {
    const r = generateComment(cls(), student());
    expect(r.empty).toBe(true);
  });

  it('excludes inactive topics', () => {
    const r = generateComment(cls(), student({ levels: { t5: '4', t1: '4' } }));
    expect(r.text).not.toContain('hidden topic');
  });

  it('groups topics by band with an Oxford comma', () => {
    const r = generateComment(
      cls({ includeTopicSummary: false, defaultTone: 'direct' }),
      student({ levels: { t1: '4', t2: 'M', t3: '4' }, closing: 'none', seed: 6 }),
    );
    expect(r.text).toMatch(/^Jordan is strong in solving equations, persuasive writing, and lab safety\. /);
    // a strong student still gets a next step
    expect(r.text).toMatch(/next step|should|extend|challenge/i);
  });

  it('gives different wording to students with identical levels and different seeds', () => {
    const c = cls();
    const levels = { t1: '4', t2: '3', t3: '2' } as Record<string, Level>;
    const texts = [0, 1, 2, 3, 4].map((seed) => generateComment(c, student({ levels, seed })).text);
    expect(new Set(texts).size).toBe(5);
  });

  it('shortens comments to fit the character limit', () => {
    const levels = { t1: '4', t2: '3', t3: '2', t4: '1' } as Record<string, Level>;
    const skills = { resp: 'E', org: 'E', ind: 'G', col: 'N', ini: 'S', sr: 'N' } as const;
    for (const tone of TONES)
      for (const pronoun of PRONOUNS)
        for (const limit of [500, 400, 300]) {
          const s = student({ levels, skills: { ...skills }, tone, pronoun, attendance: 'occasional', participation: 'active', engagement: 'engaged' });
          const full = generateComment(cls({ charLimit: limit }), s, { ignoreLimit: true, strict: true });
          const fit = generateComment(cls({ charLimit: limit }), s, { strict: true });
          check(fit.text, pronoun, `${tone}/${pronoun}/${limit}`);
          expect(fit.text.length, `${tone}/${pronoun}/${limit}: ${fit.text}`).toBeLessThanOrEqual(limit);
          expect(fit.shortened).toBe(full.text.length > limit);
          // every topic is still mentioned
          for (const t of ['solving equations', 'persuasive writing', 'lab safety', 'map skills']) expect(fit.text).toContain(t);
        }
  });

  it('shuffle changes the wording, even for comments shortened to fit', () => {
    for (const limit of [null, 1000, 600, 500]) {
      const c = { ...demoClass(), charLimit: limit };
      let unchanged = 0;
      for (const s of c.students) {
        const before = generateComment(c, s);
        const after = generateComment(c, { ...s, seed: s.seed + 1 });
        if (after.text === before.text) unchanged++;
        if (limit) expect(after.text.length).toBeLessThanOrEqual(limit);
      }
      // Only a comment squeezed right up against a tight limit may have no other wording.
      expect(unchanged, `limit ${limit}`).toBeLessThanOrEqual(limit && limit <= 500 ? 1 : 0);
    }
  });

  it('fits a word limit as well as a character limit', () => {
    const s = student({ levels: { t1: '4', t2: '3', t3: '2', t4: '1' }, skills: { resp: 'E', org: 'E', col: 'N', ini: 'S' }, attendance: 'occasional', participation: 'active' });
    for (const words of [150, 100, 70]) {
      const r = generateComment(cls({ charLimit: words, limitUnit: 'words', includeTopicSummary: true }), s, { strict: true });
      expect(r.text.trim().split(/\s+/).length, `${words}: ${r.text}`).toBeLessThanOrEqual(words);
    }
  });

  it('leaves comments alone when auto-fit is off', () => {
    const s = student({ levels: { t1: '4', t2: '3', t3: '2', t4: '1' }, skills: { resp: 'E', org: 'E', col: 'N' } });
    const r = generateComment(cls({ charLimit: 200, autoFit: false }), s);
    expect(r.shortened).toBe(false);
    expect(r.text.length).toBeGreaterThan(200);
  });

  it('adds a personal note with proper punctuation', () => {
    const r = generateComment(cls(), student({ levels: { t1: '3' }, note: 'her science fair project was a highlight', closing: 'none' }));
    expect(r.text).toMatch(/Her science fair project was a highlight\.$/);
  });

  for (const tone of TONES) {
    for (const pronoun of PRONOUNS) {
      it(`produces clean comments: ${tone} / ${pronoun}`, () => {
        const rand = rng(tone.length * 31 + pronoun.length);
        const any = <T,>(arr: T[]) => arr[Math.floor(rand() * arr.length)];
        // Every closing, attendance, participation and engagement option, with many seeds…
        for (const closing of CLOSINGS)
          for (const attendance of ATT)
            for (const participation of PART)
              for (const engagement of ENG) {
                const levels: Record<string, Level> = {};
                for (const t of ['t1', 't2', 't3', 't4']) {
                  const l = any(LEVELS);
                  if (l) levels[t] = l;
                }
                const skills: Partial<Record<LearningSkillId, LSLevel>> = {};
                for (const id of SKILLS) {
                  const v = any(LS);
                  if (v) skills[id] = v;
                }
                const s = student({
                  pronoun, tone, closing, attendance, participation, engagement, levels, skills,
                  seed: Math.floor(rand() * 60),
                });
                const r = generateComment(cls({ includeTopicSummary: rand() > 0.5 }), s, { strict: true });
                if (!r.empty) check(r.text, pronoun, `${tone}/${pronoun}/${closing}/${attendance}/${participation}/${engagement}`);
              }
        // …and every seed with every single level, so every variant is rendered.
        for (let seed = 0; seed < 12; seed++)
          for (const lv of LEVELS.filter(Boolean) as Level[])
            for (const lsv of LS.filter(Boolean) as LSLevel[]) {
              const s = student({ pronoun, tone, seed, levels: { t1: lv }, skills: { resp: lsv, col: lsv } });
              const r = generateComment(cls(), s, { strict: true });
              check(r.text, pronoun, `${tone}/${pronoun}/seed ${seed}/${lv}/${lsv}`);
              if (pronoun !== 'name' && tone !== 'concise') expect(r.text).toContain('Jordan');
            }
      });
    }
  }
});
