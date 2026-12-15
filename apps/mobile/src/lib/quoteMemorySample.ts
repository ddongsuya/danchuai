// 지난 견적 카드 예시 화면(/preview/quote-memory)에 쓰는 지어낸 값. 실제 기관·의뢰자 정보는 넣지 않는다.
import type { DanchuLabItem } from './marketClient';
import type { DraftCardData, DraftReply } from './quoteDraft';
import type { MemoryCardData } from './quoteMemory';

/** 예시 화면은 개발 중이거나 Vercel 미리보기 빌드에서만 연다. 실제 서비스(production)에서는 숨긴다 */
export function previewOpen(env: string | undefined = process.env.EXPO_PUBLIC_VERCEL_ENV, dev: boolean = typeof __DEV__ !== 'undefined' && __DEV__): boolean {
  return dev || env === 'preview' || env === 'development';
}

export type SampleState = 'card' | 'few' | 'off';

export const SAMPLE_STATES: { key: SampleState; label: string; note: string | null }[] = [
  { key: 'card', label: '카드 있음', note: null },
  { key: 'few', label: '기록 적음', note: '우리 기관 견적 기록이 3건이 안 되면 카드를 숨겨요.' },
  { key: 'off', label: 'AI 기억 끔', note: '견적 설계도에서 AI 기억을 꺼 두면 카드를 숨겨요.' },
];

export const SAMPLE_ITEM: DanchuLabItem = {
  no: 'DC-2026-0001',
  title: '예시 물질 랫드 반복투여독성',
  categories: '일반독성',
  client: null,
  clientHint: '바이오 기업 (선정 전)',
  group: 'work',
  stage: '견적 작성',
  next: '견적서 보내기',
  due: '2026-12-22',
  steps: [
    { label: '요청 받음', at: '12.10', state: 'done' },
    { label: '참여', at: '12.11', state: 'done' },
    { label: '견적 작성', at: '', state: 'now' },
    { label: '견적 보내기', at: '', state: 'next' },
  ],
  money: [],
};

export const SAMPLE_CARD: MemoryCardData = {
  records: 12,
  from: 'doc',
  tests: [
    {
      item: '랫드 4주 반복투여독성',
      counts: [
        { kind: 'eval', name: 'TK', used: 4, of: 5, amount: 8_400_000 },
        { kind: 'recovery', name: '회복군', used: 3, of: 5, amount: 6_200_000 },
        { kind: 'line', name: '조제물 분석', used: 2, of: 5, amount: 1_800_000 },
      ],
      quotes: [
        { label: '예시 A사 랫드 4주', quotedOn: '2026-10-02', old: false, same: 'item' },
        { label: '예시 B사 랫드 4주', quotedOn: '2026-07-15', old: false, same: 'item' },
        { label: '예시 C사 랫드 4주', quotedOn: '2026-03-08', old: false, same: 'item' },
        { label: '예시 D사 랫드 13주', quotedOn: '2025-11-20', old: true, same: 'category' },
        { label: '예시 E사 랫드 2주', quotedOn: null, old: false, same: 'category' },
      ],
    },
    {
      item: '복귀돌연변이시험',
      counts: [{ kind: 'line', name: '추가 균주', used: 1, of: 3, amount: null }],
      quotes: [
        { label: '예시 A사 Ames', quotedOn: '2026-09-21', old: false, same: 'item' },
        { label: '예시 F사 Ames', quotedOn: '2026-05-03', old: false, same: 'item' },
        { label: '예시 G사 Ames', quotedOn: '2025-10-30', old: true, same: 'item' },
      ],
    },
  ],
};

/** 견적서 초안 예시. 기본 포함 규칙 2개가 들어가고, 특수 분석 한 줄은 금액을 넣어야 하는 모습 */
export const SAMPLE_DRAFT: DraftCardData = {
  docNo: 'Q-2026-0001',
  created: true,
  path: '/cro/docs/sample/fill',
  tests: 3,
  grand: 61_490_000,
  manualNeeded: ['예시 특수 분석'],
  applied: [
    { test: '랫드 4주 반복투여독성', label: '회복군 넣기 (대조군·고용량군 성별 5마리)' },
    { test: '랫드 4주 반복투여독성', label: '조제물 분석 1,800,000원 넣기' },
  ],
  chips: [{ test: '랫드 4주 반복투여독성', label: 'TK 병행 추가' }],
};

/** 예시 화면에서 "견적서 초안 만들기"를 누르면 단추를 부르지 않고 예시를 준다 */
export const sampleDraft = (): Promise<DraftReply> => new Promise((ok) => setTimeout(() => ok({ source: 'danchu', card: SAMPLE_DRAFT }), 500));
