// 견적서 초안 카드의 표시 문구(순수 함수). 값은 서버(/v1/lab/requests/:no/draft)가 단추에서 받아 준 그대로다.
// 금액은 단추가 계산한 값만 보여 준다.
import { formatWonShort } from '@danchuai/core';

export interface DraftLine {
  test: string;
  label: string;
}
export interface DraftCardData {
  docNo: string | null;
  /** false: 이미 있던 견적서를 열었다(규칙을 다시 넣지 않았다) */
  created: boolean;
  path: string;
  tests: number;
  grand: number;
  manualNeeded: string[];
  applied: DraftLine[] | null;
  chips: DraftLine[];
}
export type DraftEmpty = 'off' | 'not_joined';
export type DraftReply = { source: 'danchu'; card: DraftCardData } | { source: 'danchu'; card: null; reason: DraftEmpty };

/** 4,180만원 · 1억 2,000만원 */
export function wonLabel(n: number): string {
  if (!Number.isFinite(n) || n < 0) return '';
  return `${formatWonShort(Math.round(n))}원`.replace(/원원$/, '원');
}

export const draftHead = (d: DraftCardData) => (d.created ? '견적서 초안을 만들었어요' : '이미 만든 견적서가 있어요');

/** 넣은 규칙 칸에 규칙이 없을 때의 한 줄 */
export function appliedNote(d: DraftCardData): string | null {
  if (d.applied === null) return '이미 있던 견적서라 규칙을 다시 넣지 않았어요.';
  if (d.applied.length === 0) return '이 요청에 맞는 기본 포함 규칙이 없었어요.';
  return null;
}

export const EMPTY_NOTE: Record<DraftEmpty, string> = {
  not_joined: '요청에 참여한 뒤에 만들 수 있어요.',
  off: '견적서 툴을 쓰는 기관만 만들 수 있어요.',
};

/** 단추 웹 주소. 서버가 경로 모양을 확인했지만 한 번 더 본다 */
export function draftUrl(base: string, d: DraftCardData): string | null {
  return /^\/cro\/docs\/[A-Za-z0-9-]{1,64}\/fill$/.test(d.path) ? `${base.replace(/\/$/, '')}${d.path}` : null;
}
