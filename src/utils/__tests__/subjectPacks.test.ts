import { describe, expect, it } from 'vitest';
import { SUBJECT_PACKS } from '../../data/subjectPacks';
import { generateComment } from '../commentGenerator';
import type { ClassRoom, Level, Student } from '../../types';

describe('subject packs', () => {
  it('every pack produces clean comments in every tone', () => {
    for (const pack of SUBJECT_PACKS) {
      const topics = pack.topics.map((name, i) => ({ id: 't' + i, name, active: true }));
      const levels: Record<string, Level> = Object.fromEntries(topics.map((t, i) => [t.id, (['4', '3', '2', 'M', '1', 'R'] as Level[])[i % 6]]));
      for (const tone of ['professional', 'warm', 'direct', 'concise'] as const) {
        const c: ClassRoom = { id: 'c', name: pack.label, topics, students: [], defaultTone: tone, defaultClosing: 'ahead', charLimit: null, limitUnit: 'chars', autoFit: true, includeTopicSummary: true, useLearningSkills: true, createdAt: 0 };
        const s: Student = { id: 's', firstName: 'Sam', lastName: 'Lee', preferredName: '', pronoun: 'they', levels, skills: { resp: 'E', col: 'N' }, attendance: null, participation: 'active', engagement: null, closing: 'default', tone: 'default', note: '', seed: 1, editedComment: null };
        const text = generateComment(c, s, { strict: true }).text;
        for (const t of pack.topics) expect(text, pack.label).toContain(t);
        expect(text).not.toMatch(/[{}]|\s{2}/);
      }
    }
  });
  it('has no duplicate topics within a pack', () => {
    for (const p of SUBJECT_PACKS) expect(new Set(p.topics).size, p.label).toBe(p.topics.length);
  });
});
