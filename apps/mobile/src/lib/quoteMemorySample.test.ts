import { describe, expect, it } from 'vitest';

import { previewOpen, SAMPLE_CARD, SAMPLE_ITEM, SAMPLE_STATES } from './quoteMemorySample';

describe('지난 견적 카드 예시 화면', () => {
  it('실제 서비스에서는 닫고, 미리보기·개발에서만 연다', () => {
    expect(previewOpen('production', false)).toBe(false);
    expect(previewOpen(undefined, false)).toBe(false);
    expect(previewOpen('', false)).toBe(false);
    expect(previewOpen('preview', false)).toBe(true);
    expect(previewOpen('development', false)).toBe(true);
    expect(previewOpen('production', true)).toBe(true);
  });

  it('예시 값은 실제 화면과 같은 모양이다', () => {
    // 단추 요청 번호 모양(marketClient RFQ_NO). 앱 연결 모듈을 불러오지 않으려고 같은 식을 쓴다
    expect(/^DC-\d{4}-\d{4,6}$/.test(SAMPLE_ITEM.no)).toBe(true);
    expect(SAMPLE_CARD.records).toBeGreaterThanOrEqual(3);
    for (const t of SAMPLE_CARD.tests) {
      expect(t.quotes.length).toBeGreaterThan(0);
      expect(t.quotes.length).toBeLessThanOrEqual(5);
      for (const c of t.counts) expect(c.used).toBeLessThanOrEqual(c.of);
    }
  });

  it('세 가지 상태를 고를 수 있고, 카드가 없는 두 상태는 까닭을 적는다', () => {
    expect(SAMPLE_STATES.map((s) => s.key)).toEqual(['card', 'few', 'off']);
    expect(SAMPLE_STATES.filter((s) => s.key !== 'card').every((s) => !!s.note)).toBe(true);
  });
});

describe('견적서 초안 예시', () => {
  it('지어낸 값만, 금액은 원 단위 정수, 경로는 견적서 모양', async () => {
    const { SAMPLE_DRAFT, sampleDraft } = await import('./quoteMemorySample');
    expect(SAMPLE_DRAFT.path).toMatch(/^\/cro\/docs\/[A-Za-z0-9-]+\/fill$/);
    expect(Number.isInteger(SAMPLE_DRAFT.grand)).toBe(true);
    expect(SAMPLE_DRAFT.applied?.length).toBeGreaterThan(0);
    expect((await sampleDraft()).card).toBe(SAMPLE_DRAFT);
  });
});
