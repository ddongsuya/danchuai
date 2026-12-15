// 견적서 초안 카드 (에이전트 연결 2단계, 방식 1: AI 없이 단추 코드가 만든다).
// 단추 quote_doc(level auto, 의뢰자에게 보이지 않는 기관 안 기록)이 만든 견적서 초안의 요약만 앱에 돌려준다.
// 금액은 단추가 계산한 값 그대로다. AI에게는 보내지 않는다.
import { z } from "zod";

const Line = z.object({ test: z.string().max(200), label: z.string().max(200) });
const Draft = z.object({
  tests: z.number().int().nonnegative(),
  grand: z.number().nonnegative(),
  manualNeeded: z.array(z.string().max(200)).max(50),
  applied: z.array(Line).max(50).nullable(),
  chips: z.array(Line).max(20),
});
const Answer = z.object({
  docNo: z.string().max(40).nullable(),
  created: z.boolean(),
  path: z.string().regex(/^\/cro\/docs\/[A-Za-z0-9-]{1,64}\/fill$/),
  draft: Draft,
});

export interface DraftCard {
  docNo: string | null;
  /** false: 이미 있던 견적서를 열었다 (규칙을 다시 넣지 않았다) */
  created: boolean;
  /** 단추 웹에서 견적서를 여는 경로 */
  path: string;
  tests: number;
  grand: number;
  manualNeeded: string[];
  applied: { test: string; label: string }[] | null;
  chips: { test: string; label: string }[];
}

/** 카드를 만들지 못한 까닭. off: 견적서 툴을 쓰지 않는 기관 · not_joined: 참여 전 */
export type DraftEmpty = "off" | "not_joined";

export function draftCard(raw: unknown): DraftCard | null {
  const p = Answer.safeParse(raw);
  if (!p.success) return null;
  const { draft: d, ...head } = p.data;
  return { ...head, tests: d.tests, grand: d.grand, manualNeeded: d.manualNeeded, applied: d.applied, chips: d.chips };
}
