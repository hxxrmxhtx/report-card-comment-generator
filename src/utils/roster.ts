import type { Pronoun } from '../types';

export interface ParsedStudent {
  firstName: string;
  lastName: string;
  pronoun: Pronoun | null;
  preferredName?: string;
}

export type NameOrder = 'last-first' | 'first-last';

const PRONOUN_WORDS: Record<string, Pronoun> = {
  f: 'she', female: 'she', girl: 'she', she: 'she', her: 'she', 'she/her': 'she',
  m: 'he', male: 'he', boy: 'he', he: 'he', him: 'he', 'he/him': 'he',
  x: 'they', nb: 'they', 'non-binary': 'they', nonbinary: 'they', they: 'they', them: 'they', 'they/them': 'they',
  name: 'name', 'name only': 'name', none: 'name',
};

export function toPronoun(v: string): Pronoun | null {
  return PRONOUN_WORDS[v.trim().toLowerCase()] ?? null;
}

/** Split one CSV/TSV line, respecting double quotes. */
export function splitLine(line: string): string[] {
  const delim = line.includes('\t') ? '\t' : ',';
  const out: string[] = [];
  let cur = '';
  let q = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (q && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else q = !q;
    } else if (ch === delim && !q) {
      out.push(cur);
      cur = '';
    } else cur += ch;
  }
  out.push(cur);
  return out.map((s) => s.trim());
}

/** Column titles that identify a header row (name-ish ones decide; others are just ignored). */
const NAME_HEADER = /^(first|first ?name|given|given ?name|last|last ?name|surname|family ?name|name|student|student ?name|full ?name|legal ?name|preferred ?name)$/i;
const OTHER_HEADER = /^(pronouns?|gender|sex|student ?(number|no\.?|#|id)|oen|id|grade|homeroom|class|email|e-?mail|dob|birth ?date|date of birth)$/i;
const isHeaderCell = (c: string) => NAME_HEADER.test(c) || OTHER_HEADER.test(c);

/**
 * Parse a pasted list or a .csv/.txt file.
 * Accepts: "First Last", "Last, First", "First, Last" (with a header row or the
 * chosen order), an optional pronoun/gender column, tab- or comma-separated.
 */
export function parseRoster(text: string, order: NameOrder = 'last-first'): ParsedStudent[] {
  const lines = text.replace(/^﻿/, '').split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  if (!lines.length) return [];

  let cols: { first?: number; last?: number; full?: number; pronoun?: number; preferred?: number } | null = null;
  const firstCells = splitLine(lines[0]);
  const headerLike = firstCells.some((c) => NAME_HEADER.test(c)) && firstCells.filter((c) => c && !isHeaderCell(c)).length <= Math.floor(firstCells.length / 2);
  if (headerLike && firstCells.length === 1) {
    // A single "Name" title over a plain list: skip it and read the list normally.
    lines.shift();
  } else if (headerLike) {
    cols = {};
    firstCells.forEach((c, i) => {
      const k = c.toLowerCase().replace(/\s+/g, '');
      if (/^(preferred|preferredname)$/.test(k)) cols!.preferred = i;
      else
      if (/^(first|firstname|given|givenname)$/.test(k)) cols!.first = i;
      else if (/^(last|lastname|surname|familyname)$/.test(k)) cols!.last = i;
      else if (/^(name|student|studentname|fullname|legalname)$/.test(k)) cols!.full = i;
      else if (/^(pronoun|pronouns|gender|sex)$/.test(k)) cols!.pronoun = i;
    });
    lines.shift();
  }

  const out: ParsedStudent[] = [];

  // One line of comma-separated full names: "Maya Chen, Daniel Ross, Priya Shah"
  if (!lines.length) return [];
  if (!cols && lines.length === 1) {
    const cells = splitLine(lines[0]).filter(Boolean);
    const looksLikeList = cells.length >= 3 ? !toPronoun(cells[cells.length - 1]) : cells.length === 2 && cells.every((c) => /\s/.test(c));
    if (looksLikeList) {
      for (const c of cells) {
        const [firstName, lastName] = splitFull(c, 'first-last');
        out.push({ firstName, lastName, pronoun: null });
      }
      return out;
    }
  }

  for (const line of lines) {
    let cells = splitLine(line).filter((c, i, arr) => c !== '' || i < arr.length - 1);
    if (!cells.some(Boolean)) continue;

    let firstName = '';
    let lastName = '';
    let pronoun: Pronoun | null = null;

    if (cols) {
      if (cols.pronoun !== undefined) pronoun = toPronoun(cells[cols.pronoun] ?? '');
      if (cols.first !== undefined || cols.last !== undefined) {
        firstName = cells[cols.first ?? -1] ?? '';
        lastName = cells[cols.last ?? -1] ?? '';
      } else if (cols.full !== undefined) {
        [firstName, lastName] = splitFull(cells[cols.full] ?? '', order);
      }
    } else {
      // A trailing pronoun / gender column is optional
      const last = cells[cells.length - 1];
      if (cells.length > 1 && toPronoun(last)) {
        pronoun = toPronoun(last);
        cells = cells.slice(0, -1);
      }
      cells = cells.filter(Boolean);
      if (cells.length >= 2) {
        if (order === 'last-first') [lastName, firstName] = [cells[0], cells[1]];
        else [firstName, lastName] = [cells[0], cells[1]];
      } else if (cells.length === 1) {
        [firstName, lastName] = splitFull(cells[0], 'first-last');
      }
    }
    firstName = firstName.trim();
    lastName = lastName.trim();
    const preferredName = cols?.preferred !== undefined ? (cells[cols.preferred] ?? '').trim() : '';
    if (firstName || lastName) out.push(preferredName ? { firstName, lastName, pronoun, preferredName } : { firstName, lastName, pronoun });
  }
  return out;
}

/** "Maya Chen" → [Maya, Chen]; "Chen, Maya" → [Maya, Chen] */
function splitFull(full: string, order: NameOrder): [string, string] {
  const s = full.trim();
  if (s.includes(',')) {
    const [a, b] = s.split(',').map((x) => x.trim());
    return order === 'last-first' ? [b, a] : [a, b];
  }
  const parts = s.split(/\s+/);
  if (parts.length === 1) return [parts[0], ''];
  return [parts[0], parts.slice(1).join(' ')];
}
