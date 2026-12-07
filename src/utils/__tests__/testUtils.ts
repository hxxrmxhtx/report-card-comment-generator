import { oxfordJoin, type Template } from '../grammar';
import type { Pronoun } from '../../types';
import {
  ACHIEVEMENT, ATTENDANCE, CLOSING_TEXT, STRETCH, ENGAGEMENT, LEARNING_SKILLS, LS_NEXT, LS_STRENGTHS, OPENING, PARTICIPATION,
} from '../../data/templates';

export const PRONOUN_WORDS = /\b(she|he|her|hers|him|his|herself|himself|they|them|their|theirs|themselves)\b/i;

/** Every {v:plural|singular} pair used anywhere in the templates. */
function collectVerbPairs(): Array<[string, string]> {
  const seen = new Map<string, string>();
  const scan = (s: string) => {
    for (const m of s.matchAll(/\{v:([^|{}]+)\|([^|{}]+)\}/g)) seen.set(m[1], m[2]);
  };
  allTemplateStrings().forEach(({ text }) => scan(text));
  LEARNING_SKILLS.forEach((l) => [...l.E, ...l.G].forEach(scan));
  return [...seen.entries()];
}

/** Flatten every template into labelled strings (both p and n variants). */
export function allTemplates(): Array<{ where: string; t: Template }> {
  const out: Array<{ where: string; t: Template }> = [];
  const walk = (obj: unknown, path: string) => {
    if (Array.isArray(obj)) obj.forEach((t, i) => out.push({ where: `${path}[${i}]`, t: t as Template }));
    else if (obj && typeof obj === 'object') for (const [k, v] of Object.entries(obj)) walk(v, `${path}.${k}`);
  };
  walk(OPENING, 'OPENING');
  walk(ACHIEVEMENT, 'ACHIEVEMENT');
  walk(LS_STRENGTHS, 'LS_STRENGTHS');
  walk(LS_NEXT, 'LS_NEXT');
  walk(ATTENDANCE, 'ATTENDANCE');
  walk(PARTICIPATION, 'PARTICIPATION');
  walk(ENGAGEMENT, 'ENGAGEMENT');
  walk(CLOSING_TEXT, 'CLOSING_TEXT');
  walk(STRETCH, 'STRETCH');
  return out;
}

export function allTemplateStrings() {
  return allTemplates().flatMap(({ where, t }) =>
    typeof t === 'string' ? [{ where, text: t, variant: 'both' }] : [
      { where: where + '.p', text: t.p, variant: 'p' },
      { where: where + '.n', text: t.n, variant: 'n' },
    ],
  );
}

export const PRONOUNS: Pronoun[] = ['she', 'he', 'they', 'name'];
export const VARS = {
  list: 'domain and range, persuasive writing, and lab safety',
  area: 'these areas',
  Area: 'These areas',
  strengths: oxfordJoin(LEARNING_SKILLS.map((l) => l.E[0])),
  skills: 'organization and collaboration',
  nexts: oxfordJoin(LEARNING_SKILLS.flatMap((l) => [...l.S, ...l.N])),
};

const VERBS = collectVerbPairs();
const SINGULAR = new Set(VERBS.map(([, s]) => s).filter((s) => !VERBS.some(([p]) => p === s)));
const PLURAL = new Set(VERBS.map(([p]) => p).filter((p) => !VERBS.some(([, s]) => s === p)));

/** Returns a description of any subject–verb agreement error, or null. */
export function agreementError(text: string, pronoun: Pronoun, name: string): string | null {
  const words = text.replace(/[.,;:!?]/g, ' ').split(/\s+/).filter(Boolean);
  const subjects = pronoun === 'they' ? ['they', 'They'] : pronoun === 'name' ? [name] : pronoun === 'she' ? ['she', 'She'] : ['he', 'He'];
  for (let i = 0; i < words.length - 1; i++) {
    if (!subjects.includes(words[i])) continue;
    // "see Maya complete", "help them stay": a bare infinitive is correct here
    if (i > 0 && /^(see|watch|hear|help|helped|helps|let|make|to|for|that)$/i.test(words[i - 1])) continue;
    let j = i + 1;
    if (/ly$/.test(words[j]) && j + 1 < words.length) j++; // skip one adverb ("consistently", "truly")
    const verb = words[j];
    if (pronoun === 'they' && SINGULAR.has(verb)) return `"${words[i]} ${verb}"`;
    if (pronoun !== 'they' && PLURAL.has(verb)) return `"${words[i]} ${verb}"`;
  }
  return null;
}

