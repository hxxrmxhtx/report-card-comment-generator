import { describe, expect, it } from 'vitest';
import { createContext, joinTopics, oxfordJoin, render, renderString } from '../grammar';
import type { Pronoun } from '../../types';
import { ACHIEVEMENT } from '../../data/templates';
import { PRONOUN_WORDS, PRONOUNS, VARS, agreementError, allTemplateStrings, allTemplates } from './testUtils';

describe('grammar engine basics', () => {
  it('conjugates verbs for each pronoun', () => {
    const t = '{Subj} {v:have|has} worked hard. {Subj} {v:are|is} proud of {pos} effort and {v:push|pushes} {ref}.';
    const name = (p: Pronoun) => render(p === 'name' ? 'x' : t, createContext('Maya', p));
    expect(name('she')).toBe('Maya has worked hard. She is proud of her effort and pushes herself.');
    expect(name('he')).toBe('Maya has worked hard. He is proud of his effort and pushes himself.');
    expect(name('they')).toBe('Maya has worked hard. They are proud of their effort and push themselves.');
  });

  it('uses the name, never pronouns, in Name only mode', () => {
    const ctx = createContext('Sam', 'name', true);
    expect(renderString('{Subj} {v:have|has} grown. {Subj} {v:are|is} ready.', ctx)).toBe('Sam has grown. Sam is ready.');
    expect(() => renderString('{pos} work', createContext('Sam', 'name', true))).toThrow();
  });

  it('picks the n variant in Name only mode', () => {
    const t = { p: 'I enjoy {pos} ideas.', n: 'I enjoy those ideas.' };
    expect(render(t, createContext('Ana', 'name', true))).toBe('I enjoy those ideas.');
    expect(render(t, createContext('Ana', 'they', true))).toBe('I enjoy their ideas.');
  });

  it('objR introduces the name first, then uses the object pronoun', () => {
    const ctx = createContext('Leo', 'he');
    expect(renderString('I encourage {objR} to try.', ctx)).toBe('I encourage Leo to try.');
    expect(renderString('I encourage {objR} to try.', ctx)).toBe('I encourage him to try.');
  });

  it('joins lists with an Oxford comma', () => {
    expect(oxfordJoin(['a'])).toBe('a');
    expect(oxfordJoin(['a', 'b'])).toBe('a and b');
    expect(oxfordJoin(['a', 'b', 'c'])).toBe('a, b, and c');
    expect(joinTopics(['domain and range', 'inverse functions'])).toBe('domain and range, as well as inverse functions');
    expect(joinTopics(['domain and range', 'graphs', 'growth and decay'])).toBe('domain and range, graphs, as well as growth and decay');
    expect(joinTopics(['graphs', 'tables'])).toBe('graphs and tables');
  });
});

describe('template library', () => {
  const strings = allTemplateStrings();

  it('has at least 4 variants for every tone and achievement band', () => {
    for (const tone of Object.values(ACHIEVEMENT)) for (const band of Object.values(tone)) expect(band.length).toBeGreaterThanOrEqual(4);
  });

  it('introduces the student before any pronoun and before any verb token', () => {
    for (const { where, text } of strings) {
      const tokens = [...text.matchAll(/\{(Name|Subj|subj|objR|sub|Sub|obj|Obj|pos|Pos|ref|v:[^}]+)\}/g)].map((m) => m[1]);
      const firstPronoun = tokens.findIndex((t) => /^(sub|Sub|obj|Obj|pos|Pos|ref)$/.test(t));
      const firstNameTok = tokens.findIndex((t) => /^(Name|Subj|subj|objR)$/.test(t));
      if (firstPronoun >= 0) expect(firstNameTok, where).toBeGreaterThanOrEqual(0);
      if (firstPronoun >= 0) expect(firstNameTok, where).toBeLessThan(firstPronoun);
      const firstVerb = tokens.findIndex((t) => t.startsWith('v:'));
      const firstSubject = tokens.findIndex((t) => /^(Name|Subj|subj|sub|Sub)$/.test(t));
      const injectsVerbs = /\{strengths\}/.test(text);
      if (firstVerb >= 0 || injectsVerbs) expect(firstSubject, where).toBeGreaterThanOrEqual(0);
      if (firstVerb >= 0) expect(firstSubject, where).toBeLessThan(firstVerb);
    }
  });

  it('never uses pronoun-only tokens in strings used for Name only mode', () => {
    for (const { where, text, variant } of strings) {
      if (variant === 'p') continue;
      expect(text, where).not.toMatch(/\{(sub|Sub|obj|Obj|pos|Pos|ref)\}/);
    }
  });

  for (const pronoun of PRONOUNS) {
    for (const nameUsed of [false, true]) {
      it(`renders every template cleanly for "${pronoun}" (name already used: ${nameUsed})`, () => {
        for (const { where, t } of allTemplates()) {
          const ctx = createContext('Maya', pronoun, true);
          ctx.nameUsed = nameUsed;
          const out = render(t, ctx, VARS);
          expect(out, where).not.toMatch(/[{}]/);
          expect(out, where).not.toMatch(/ {2}|\s[,.;!?]/);
          expect(out.charAt(0), where).toMatch(/[A-Z]/);
          expect(out, where).toMatch(/[.!?]$/);
          if (pronoun === 'name') expect(out, where).not.toMatch(PRONOUN_WORDS);
          // Style rules from report card writing guides: no absolutes, no cheering, no predictions.
          expect(out, where).not.toMatch(/\b(always|never|best|will)\b|!/i);
          // Comments are written in the third person: never "I", "we", or "you".
          expect(out, where).not.toMatch(/\bI\b|\bI'(m|ve|d|ll)\b|\b(me|my|mine|we|we've|we're|our|ours|us|you|your|yours)\b/i);
          expect(agreementError(out, pronoun, 'Maya'), `${where}: ${out}`).toBeNull();
        }
      });
    }
  }
});
