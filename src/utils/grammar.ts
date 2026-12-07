import type { Pronoun } from '../types';

/**
 * Grammar engine
 * ---------------
 * Templates use these tokens:
 *
 *   {Name}        the student's name (always the name)
 *   {Subj}        sentence-start subject: the name the first time the student is
 *                 mentioned in a comment, then She / He / They. In "Name only" mode
 *                 it is always the name.
 *   {subj}        same as {Subj} but lower-case pronoun (mid-sentence subject)
 *   {objR}        object reference: the name if the student has not been named yet
 *                 (or in "Name only" mode), otherwise her / him / them
 *   {sub} {Sub}   she / he / they            (pronoun modes only)
 *   {obj} {Obj}   her / him / them           (pronoun modes only)
 *   {pos} {Pos}   her / his / their          (pronoun modes only)
 *   {ref}         herself / himself / themselves (pronoun modes only)
 *   {v:plural|singular}  verb that agrees with the most recent subject in the
 *                 template, e.g. {v:have|has}. A name is singular; "they" is plural.
 *
 * A template is either a plain string, or { p, n } where `p` is used for
 * She / He / They and `n` is a pronoun-free rewrite used for "Name only".
 * Pronoun-only tokens ({sub} {obj} {pos} {ref}) are never allowed in a string
 * that is rendered in "Name only" mode – this is enforced by the tests.
 */

export type Template = string | { p: string; n: string };

export interface PronounSet {
  sub: string;
  obj: string;
  pos: string;
  ref: string;
  plural: boolean;
}

export const PRONOUNS: Record<Exclude<Pronoun, 'name'>, PronounSet> = {
  she: { sub: 'she', obj: 'her', pos: 'her', ref: 'herself', plural: false },
  he: { sub: 'he', obj: 'him', pos: 'his', ref: 'himself', plural: false },
  they: { sub: 'they', obj: 'them', pos: 'their', ref: 'themselves', plural: true },
};

export const PRONOUN_LABELS: Record<Pronoun, string> = {
  she: 'She',
  he: 'He',
  they: 'They',
  name: 'Name only',
};

/** Per-comment state: remembers whether the student has been named yet. */
export interface GrammarContext {
  name: string;
  pronoun: Pronoun;
  nameUsed: boolean;
  /** Throw on any problem instead of recovering (used by tests). */
  strict?: boolean;
}

export class GrammarError extends Error {}

export function createContext(name: string, pronoun: Pronoun, strict = false): GrammarContext {
  return { name: name.trim() || 'This student', pronoun, nameUsed: false, strict };
}

export const capitalize = (s: string) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);

/** Oxford-comma list: "A", "A and B", "A, B, and C". */
export function oxfordJoin(items: string[]): string {
  const list = items.filter(Boolean);
  if (list.length === 0) return '';
  if (list.length === 1) return list[0];
  // Two phrases that each contain "and" read better with a separating comma.
  if (list.length === 2) return /\band\b/.test(list[0]) ? `${list[0]}, and ${list[1]}` : `${list[0]} and ${list[1]}`;
  return `${list.slice(0, -1).join(', ')}, and ${list[list.length - 1]}`;
}

/**
 * Join topic names. Topics that already contain "and" ("growth and decay")
 * would blur together in a plain list, so the last one is set off with "as well as".
 */
export function joinTopics(items: string[]): string {
  const list = items.filter(Boolean);
  if (list.length < 2 || !list.some((x) => /\band\b/.test(x))) return oxfordJoin(list);
  return `${list.slice(0, -1).join(', ')}, as well as ${list[list.length - 1]}`;
}

/** Choose the right string from a template for this pronoun mode. */
export function pickTemplate(t: Template, pronoun: Pronoun): string {
  if (typeof t === 'string') return t;
  return pronoun === 'name' ? t.n : t.p;
}

/** Remove characters that would be mistaken for tokens. */
export function sanitizeText(s: string): string {
  return s.replace(/[{}]/g, '').replace(/\s+/g, ' ').trim();
}

/** Replace {key} placeholders with plain values before grammar rendering. */
export function fillVars(s: string, vars: Record<string, string>): string {
  return s.replace(/\{([A-Za-z]+)\}/g, (m, key: string) => (key in vars ? vars[key] : m));
}

const TOKEN = /\{(Name|Subj|subj|objR|sub|Sub|obj|Obj|pos|Pos|ref|v:([^|{}]+)\|([^|{}]+))\}/g;

/** Render one template string, updating the context (nameUsed). */
export function renderString(src: string, ctx: GrammarContext): string {
  const isName = ctx.pronoun === 'name';
  const set = isName ? null : PRONOUNS[ctx.pronoun as Exclude<Pronoun, 'name'>];
  let plural = false;

  const pronounOnly = (token: string, value: (p: PronounSet) => string, fallback: string) => {
    if (set) return value(set);
    if (ctx.strict) throw new GrammarError(`Pronoun token {${token}} used in Name-only mode: "${src}"`);
    return fallback;
  };

  const out = src.replace(TOKEN, (_m, tok: string, plur?: string, sing?: string) => {
    if (tok.startsWith('v:')) return plural ? plur! : sing!;
    switch (tok) {
      case 'Name':
        ctx.nameUsed = true;
        plural = false;
        return ctx.name;
      case 'Subj':
      case 'subj': {
        if (!set || !ctx.nameUsed) {
          ctx.nameUsed = true;
          plural = false;
          return ctx.name;
        }
        plural = set.plural;
        return tok === 'Subj' ? capitalize(set.sub) : set.sub;
      }
      case 'objR':
        if (!set || !ctx.nameUsed) {
          ctx.nameUsed = true;
          return ctx.name;
        }
        return set.obj;
      case 'sub':
      case 'Sub': {
        const v = pronounOnly(tok, (p) => p.sub, ctx.name);
        plural = set ? set.plural : false;
        return tok === 'Sub' ? capitalize(v) : v;
      }
      case 'obj':
      case 'Obj': {
        const v = pronounOnly(tok, (p) => p.obj, ctx.name);
        return tok === 'Obj' ? capitalize(v) : v;
      }
      case 'pos':
      case 'Pos': {
        const v = pronounOnly(tok, (p) => p.pos, `${ctx.name}'s`);
        return tok === 'Pos' ? capitalize(v) : v;
      }
      case 'ref':
        return pronounOnly(tok, (p) => p.ref, ctx.name);
      default:
        return _m;
    }
  });

  if (ctx.strict && /[{}]/.test(out)) {
    throw new GrammarError(`Unreplaced token in "${out}" (source "${src}")`);
  }
  return out;
}

/** Pick the right variant of a template, fill variables, and render grammar. */
export function render(t: Template, ctx: GrammarContext, vars: Record<string, string> = {}): string {
  return renderString(fillVars(pickTemplate(t, ctx.pronoun), vars), ctx);
}

/** Make sure a free-text sentence starts with a capital and ends with punctuation. */
export function tidySentence(s: string): string {
  let t = s.replace(/\s+/g, ' ').trim();
  if (!t) return '';
  t = capitalize(t);
  if (!/[.!?]["')\]]?$/.test(t)) t += '.';
  return t;
}

/** Final clean-up of an assembled comment. */
export function polish(text: string): string {
  return text
    .replace(/\s+/g, ' ')
    .replace(/\s+([,.;:!?])/g, '$1')
    .replace(/([.!?])\s*\./g, '$1')
    .trim()
    // Every sentence starts with a capital, even if a name or note was typed in lower case.
    .replace(/(^|[.!?]\s+)([a-z])/g, (_m, pre: string, ch: string) => pre + ch.toUpperCase());
}
