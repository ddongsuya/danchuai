// 우리 기관 지난 견적 카드 (에이전트 연결 1단계).
// 단추 quote_memory(읽기)가 준 답을 앱 카드에 필요한 칸만 남겨 돌려준다. 이 기관 기록만 들어 있다(단추가 기관을 세션으로 정한다).
// 금액은 단추 코드가 센 값을 그대로 보여 준다. AI에게는 보내지 않는다.
import { z } from "zod";

const Quote = z.object({
  label: z.string().max(200),
  quotedOn: z.string().max(10).nullable(),
  old: z.boolean(),
  same: z.enum(["item", "category"]),
});
const Count = z.object({
  kind: z.enum(["eval", "line", "recovery"]),
  name: z.string().max(200),
  used: z.number().int().nonnegative(),
  of: z.number().int().positive(),
  amount: z.number().nonnegative().nullable(),
});
const Test = z.object({ item: z.string().max(200), quotes: z.array(Quote).max(20), counts: z.array(Count).max(30) });

/** 단추 답에서 읽는 칸만. 그 밖의 칸(견적 속 시험 전체 등)은 버린다 */
const Answer = z.union([
  z.object({ on: z.literal(false) }),
  z.object({ on: z.literal(true), records: z.number().int().nonnegative(), from: z.enum(["doc", "request"]).optional(), tests: z.array(Test).max(50) }),
]);

export const MEMORY_SHOW = { quotes: 5, counts: 6 } as const;

export interface MemoryCard {
  records: number;
  /** doc: 만든 견적서의 시험으로 찾음 · request: 견적서 전, 요청서의 시험으로 찾음 */
  from: "doc" | "request";
  tests: { item: string; quotes: z.infer<typeof Quote>[]; counts: z.infer<typeof Count>[] }[];
}

/** 카드를 보여 주지 않는 까닭. off: 기관이 AI 기억을 꺼 둠 · few: 비슷한 지난 견적이 없음(기록 3건 미만 포함) · not_joined: 참여 전 */
export type MemoryEmpty = "off" | "few" | "not_joined";

export function memoryCard(raw: unknown): { card: MemoryCard } | { card: null; reason: MemoryEmpty } | null {
  const p = Answer.safeParse(raw);
  if (!p.success) return null;
  if (!p.data.on) return { card: null, reason: "off" };
  const tests = p.data.tests
    .map((t) => ({ item: t.item, quotes: t.quotes.slice(0, MEMORY_SHOW.quotes), counts: t.counts.slice(0, MEMORY_SHOW.counts) }))
    .filter((t) => t.quotes.length > 0);
  if (!tests.length) return { card: null, reason: "few" };
  return { card: { records: p.data.records, from: p.data.from ?? "doc", tests } };
}
