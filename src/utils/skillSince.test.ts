import { skillSince } from './skillSince';

const today = new Date(2026, 10, 22);

describe('skillSince (spec 007, FR-001, 003 FR-005)', () => {
  it('sem ano não inventa tempo: devolve null', () => {
    expect(skillSince(undefined, 'pt', today)).toBeNull();
    expect(skillSince(undefined, 'en', today)).toBeNull();
  });

  it('no próprio ano é "< 1 ano"; depois "N+ anos", com singular', () => {
    expect(skillSince(2026, 'pt', today)).toBe('< 1 ano');
    expect(skillSince(2025, 'pt', today)).toBe('1+ ano');
    expect(skillSince(2023, 'pt', today)).toBe('3+ anos');
    expect(skillSince(2026, 'en', today)).toBe('< 1 yr');
    expect(skillSince(2025, 'en', today)).toBe('1+ yr');
    expect(skillSince(2023, 'en', today)).toBe('3+ yrs');
  });
});
