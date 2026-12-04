import { describe, expect, it } from 'vitest';
import { parseRoster } from '../roster';

describe('parseRoster', () => {
  it('handles Last, First with an optional pronoun', () => {
    expect(parseRoster('Chen, Maya, F\nRoss, Daniel')).toEqual([
      { firstName: 'Maya', lastName: 'Chen', pronoun: 'she' },
      { firstName: 'Daniel', lastName: 'Ross', pronoun: null },
    ]);
  });
  it('handles First Last and they', () => {
    expect(parseRoster('Alex Rivera, they\nPriya Shah')).toEqual([
      { firstName: 'Alex', lastName: 'Rivera', pronoun: 'they' },
      { firstName: 'Priya', lastName: 'Shah', pronoun: null },
    ]);
  });
  it('uses a header row when present', () => {
    const csv = 'First Name,Last Name,Pronoun\nMaya,Chen,she\n"Daniel","Ross",M\n';
    expect(parseRoster(csv)).toEqual([
      { firstName: 'Maya', lastName: 'Chen', pronoun: 'she' },
      { firstName: 'Daniel', lastName: 'Ross', pronoun: 'he' },
    ]);
  });
  it('splits a single comma-separated line of full names', () => {
    expect(parseRoster('Maya Chen, Daniel Ross, Priya Shah').map((s) => s.firstName)).toEqual(['Maya', 'Daniel', 'Priya']);
  });
  it('respects First, Last order when chosen', () => {
    expect(parseRoster('Maya, Chen', 'first-last')[0]).toEqual({ firstName: 'Maya', lastName: 'Chen', pronoun: null });
  });
});
