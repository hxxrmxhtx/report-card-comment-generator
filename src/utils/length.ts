import type { ClassRoom, LimitUnit } from '../types';

export const countWords = (text: string) => (text.trim() ? text.trim().split(/\s+/).length : 0);

/** Length of a comment in the class's chosen unit. */
export const measure = (text: string, unit: LimitUnit) => (unit === 'words' ? countWords(text) : text.length);

export const unitWord = (unit: LimitUnit, n: number) => (unit === 'words' ? (n === 1 ? 'word' : 'words') : n === 1 ? 'character' : 'characters');

/** "142 / 150 words", or "120 words · 760 characters" when there is no limit. */
export function lengthLabel(c: ClassRoom, text: string): string {
  if (c.charLimit) {
    const n = measure(text, c.limitUnit);
    return `${n} / ${c.charLimit} ${unitWord(c.limitUnit, c.charLimit)}`;
  }
  const w = countWords(text);
  return `${w} ${unitWord('words', w)} · ${text.length} ${unitWord('chars', text.length)}`;
}

export const isOver = (c: ClassRoom, text: string) => (c.charLimit ? measure(text, c.limitUnit) > c.charLimit : false);
export const isNear = (c: ClassRoom, text: string) =>
  c.charLimit ? !isOver(c, text) && measure(text, c.limitUnit) > c.charLimit * 0.9 : false;
