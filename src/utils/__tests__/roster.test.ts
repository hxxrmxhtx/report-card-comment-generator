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
  it('handles school exports with extra columns and a BOM', () => {
    const csv = '\uFEFFLast Name,First Name,Student Number,Preferred Name,Gender\nNguyen,Linh,1001,,F\nSmith,Johnathan,1002,Jo,M\n';
    expect(parseRoster(csv)).toEqual([
      { firstName: 'Linh', lastName: 'Nguyen', pronoun: 'she' },
      { firstName: 'Johnathan', lastName: 'Smith', pronoun: 'he', preferredName: 'Jo' },
    ]);
  });
  it('skips a single Name title and keeps commas inside lines', () => {
    expect(parseRoster("Name\nMaya Chen\nO'Brien, Liam, M")).toEqual([
      { firstName: 'Maya', lastName: 'Chen', pronoun: null },
      { firstName: 'Liam', lastName: "O'Brien", pronoun: 'he' },
    ]);
  });
});
