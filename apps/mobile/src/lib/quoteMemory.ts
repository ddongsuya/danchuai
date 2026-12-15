// 우리 기관 지난 견적 카드의 표시 문구(순수 함수). 값은 서버(/v1/lab/requests/:no/memory)가 단추에서 읽어 준 그대로다.
import { formatWonShort } from '@danchuai/core';

export interface MemoryQuote {
  label: string;
  quotedOn: string | null;
  old: boolean;
  same: 'item' | 'category';
}
export interface MemoryCount {
  kind: 'eval' | 'line' | 'recovery';
  name: string;
  used: number;
  of: number;
  amount: number | null;
}
export interface MemoryCardData {
  records: number;
  from: 'doc' | 'request';
  tests: { item: string; quotes: MemoryQuote[]; counts: MemoryCount[] }[];
}
export type MemoryReply = { source: 'danchu'; card: MemoryCardData } | { source: 'danchu'; card: null; reason: 'off' | 'few' | 'not_joined' };

/** "5건 중 4건 · 840만원". 금액은 단추가 센 가운데 값 */
export function countMeta(c: MemoryCount): string {
  const parts = [`${c.of}건 중 ${c.used}건`];
  if (c.amount != null && Number.isFinite(c.amount) && c.amount > 0) parts.push(`${formatWonShort(Math.round(c.amount))}원`.replace(/원원$/, '원'));
  return parts.join(' · ');
}

/** 2026.10.02 · 날짜 모름 */
export const quoteDate = (q: MemoryQuote) => (q.quotedOn ? q.quotedOn.replace(/-/g, '.') : '날짜 모름');

/** 카드 머리 아래 한 줄 */
export function memorySub(d: MemoryCardData): string {
  return d.from === 'request' ? `우리 기관 견적 ${d.records}건 중에서, 요청서 시험으로 찾았어요` : `우리 기관 견적 ${d.records}건 중에서 찾았어요`;
}
