import { approval } from './score';

// Spec 014, FR-001: aprovação = critérios com nota 3 ou mais, só com a nota completa.
const criteria = [{ id: 'a' }, { id: 'b' }, { id: 'c' }, { id: 'd' }];

describe('approval', () => {
  it('sem nota ou com nota parcial não existe', () => {
    expect(approval(undefined, criteria)).toBeUndefined();
    expect(approval({ a: 4, b: 4, c: 4 }, criteria)).toBeUndefined();
  });

  it('conta os critérios com 3 ou mais e arredonda meio para cima', () => {
    expect(approval({ a: 3, b: 2.5, c: 5, d: 0.5 }, criteria)).toEqual({
      approved: 2,
      total: 4,
      percent: 50,
    });
    expect(approval({ a: 3, b: 3, c: 1 }, [{ id: 'a' }, { id: 'b' }, { id: 'c' }])).toEqual({
      approved: 2,
      total: 3,
      percent: 67,
    });
    expect(approval({ a: 5, b: 5, c: 5, d: 5 }, criteria)?.percent).toBe(100);
  });

  it('sem critérios não existe', () => {
    expect(approval({}, [])).toBeUndefined();
  });
});
