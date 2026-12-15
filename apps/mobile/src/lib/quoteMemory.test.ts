import { describe, expect, it } from 'vitest';

import { countMeta, memorySub, quoteDate } from './quoteMemory';

describe('지난 견적 카드 문구', () => {
  it('횟수와 금액(가운데 값). 금액이 없으면 횟수만', () => {
    expect(countMeta({ kind: 'eval', name: 'TK', used: 4, of: 5, amount: 8_400_000 })).toBe('5건 중 4건 · 840만원');
    expect(countMeta({ kind: 'line', name: '조제물 분석', used: 2, of: 3, amount: null })).toBe('3건 중 2건');
    expect(countMeta({ kind: 'recovery', name: '회복군', used: 1, of: 2, amount: 1_250_000.5 })).toBe('2건 중 1건 · 125만 1원');
  });
  it('날짜와 머리 아래 줄', () => {
    expect(quoteDate({ label: 'A', quotedOn: '2026-10-02', old: false, same: 'item' })).toBe('2026.10.02');
    expect(quoteDate({ label: 'A', quotedOn: null, old: false, same: 'item' })).toBe('날짜 모름');
    expect(memorySub({ records: 7, from: 'request', tests: [] })).toBe('우리 기관 견적 7건 중에서, 요청서 시험으로 찾았어요');
    expect(memorySub({ records: 7, from: 'doc', tests: [] })).toBe('우리 기관 견적 7건 중에서 찾았어요');
  });
});
