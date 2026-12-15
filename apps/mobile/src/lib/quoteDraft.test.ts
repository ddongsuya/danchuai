import { describe, expect, it } from 'vitest';

import { appliedNote, draftHead, draftUrl, wonLabel, type DraftCardData } from './quoteDraft';

const D: DraftCardData = { docNo: 'Q-1', created: true, path: '/cro/docs/d1/fill', tests: 2, grand: 41_800_000, manualNeeded: [], applied: [{ test: '랫드 4주', label: 'TK 병행 추가' }], chips: [] };

describe('견적서 초안 카드 문구', () => {
  it('금액은 원 단위 짧은 표기', () => {
    expect(wonLabel(41_800_000)).toBe('4,180만원');
    expect(wonLabel(125_000)).toBe('12만 5,000원');
    expect(wonLabel(-1)).toBe('');
  });
  it('새로 만들었는지, 이미 있던 견적서인지', () => {
    expect(draftHead(D)).toBe('견적서 초안을 만들었어요');
    expect(draftHead({ ...D, created: false })).toBe('이미 만든 견적서가 있어요');
  });
  it('넣은 규칙이 없을 때의 한 줄', () => {
    expect(appliedNote(D)).toBeNull();
    expect(appliedNote({ ...D, applied: [] })).toContain('규칙이 없었어요');
    expect(appliedNote({ ...D, applied: null })).toContain('다시 넣지 않았어요');
  });
  it('단추 웹 주소는 견적서 경로만', () => {
    expect(draftUrl('https://danchu.kr/', D)).toBe('https://danchu.kr/cro/docs/d1/fill');
    expect(draftUrl('https://danchu.kr', { ...D, path: '//evil.example/x' })).toBeNull();
  });
});
