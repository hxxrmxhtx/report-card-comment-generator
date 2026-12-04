import { APP_ID } from './storage';

export interface TopicFileEntry {
  name: string;
  active: boolean;
}

export function topicsJson(className: string, topics: TopicFileEntry[]): string {
  return JSON.stringify(
    { app: APP_ID, type: 'topics', version: 1, source: className, exportedAt: new Date().toISOString(), topics },
    null,
    2,
  );
}

/** Accepts our topic file, a plain JSON array of strings, or a .txt list (one per line). */
export function parseTopicsFile(text: string): TopicFileEntry[] {
  const trimmed = text.replace(/^﻿/, '').trim();
  if (!trimmed) throw new Error('This file is empty.');
  if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
    let raw: unknown;
    try {
      raw = JSON.parse(trimmed);
    } catch {
      throw new Error("This file isn't a valid topic list.");
    }
    const list = Array.isArray(raw) ? raw : (raw as { topics?: unknown }).topics;
    if (!Array.isArray(list)) {
      if ((raw as { type?: string }).type === 'backup' || (raw as { workspace?: unknown }).workspace)
        throw new Error('This is a full backup, not a topic list. Use Restore in the top bar instead.');
      throw new Error('No topics were found in this file.');
    }
    const out = list
      .map((t): TopicFileEntry | null => {
        if (typeof t === 'string') return { name: t.trim(), active: true };
        if (t && typeof t === 'object' && typeof (t as { name?: unknown }).name === 'string')
          return { name: (t as { name: string }).name.trim(), active: (t as { active?: boolean }).active !== false };
        return null;
      })
      .filter((t): t is TopicFileEntry => !!t && !!t.name);
    if (!out.length) throw new Error('No topics were found in this file.');
    return out;
  }
  return parseTopicLines(trimmed).map((name) => ({ name, active: true }));
}

/** Split pasted text into topic names (new lines or semicolons). */
export function parseTopicLines(text: string): string[] {
  return text
    .split(/\r?\n|;/)
    .map((s) => s.replace(/^[-*•\d.)\s]+/, '').replace(/[{}]/g, '').trim())
    .filter(Boolean);
}
