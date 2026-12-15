// 기관: 이 요청과 비슷한 우리 기관 지난 견적 (에이전트 연결 1단계, 읽기만).
// 값은 단추가 이 기관 기록만 보고 센 것이다. 앱은 보여 주기만 하고, 넣을지는 담당자가 견적서에서 정한다.
import { useCallback } from 'react';
import { StyleSheet, View } from 'react-native';

import { Chip } from '@/components/ui/Chip';
import { Txt } from '@/components/ui/Txt';
import { fonts, radius, space, tokens } from '@/constants/theme';
import { useRemote } from '@/hooks/useRemote';
import { fetchDanchuLabMemory } from '@/lib/marketClient';
import { countMeta, memorySub, quoteDate, type MemoryCardData } from '@/lib/quoteMemory';

/** 카드가 없거나(꺼 둠·기록 부족·참여 전) 읽지 못하면 아무것도 그리지 않는다. 요청 화면은 그대로 쓸 수 있다 */
export function QuoteMemory({ no }: { no: string }) {
  const load = useCallback(() => fetchDanchuLabMemory(no), [no]);
  const { state } = useRemote(load);
  if (state.kind !== 'ready' || !state.data.card) return null;
  return <QuoteMemoryCard data={state.data.card} />;
}

export function QuoteMemoryCard({ data }: { data: MemoryCardData }) {
  return (
    <View style={styles.card} accessibilityLabel="비슷한 지난 견적">
      <View style={styles.head}>
        <Txt variant="small" style={{ fontFamily: fonts.semibold }}>
          비슷한 지난 견적
        </Txt>
        <Txt variant="caption" color={tokens.muted}>
          {memorySub(data)}
        </Txt>
      </View>

      {data.tests.map((t, ti) => (
        // 같은 이름의 시험이 두 번 있을 수 있어 순서를 키에 넣는다
        <View key={`${ti}:${t.item}`} style={[styles.block, styles.line]}>
          <Txt variant="small" style={{ fontFamily: fonts.semibold }}>
            {t.item}
          </Txt>

          {t.counts.length > 0 && (
            <View style={{ gap: 6 }}>
              <Txt variant="caption" color={tokens.muted}>
                더한 것
              </Txt>
              {t.counts.map((c) => (
                <View key={`${c.kind}:${c.name}`} style={styles.tr}>
                  <Txt variant="small" style={{ flex: 1 }}>
                    {c.name}
                  </Txt>
                  <Txt variant="caption" color={tokens.muted} tabular>
                    {countMeta(c)}
                  </Txt>
                </View>
              ))}
            </View>
          )}

          <View style={{ gap: 6 }}>
            <Txt variant="caption" color={tokens.muted}>
              지난 견적 {t.quotes.length}건
            </Txt>
            {t.quotes.map((q, i) => (
              <View key={`${q.label}:${i}`} style={styles.tr}>
                <Txt variant="small" style={{ flex: 1 }} numberOfLines={1}>
                  {q.label}
                </Txt>
                {q.old && <Chip label="1년 전" />}
                {q.same === 'category' && <Chip label="같은 분류" />}
                <Txt variant="caption" color={tokens.muted} tabular>
                  {quoteDate(q)}
                </Txt>
              </View>
            ))}
          </View>
        </View>
      ))}

      <View style={[styles.block, styles.line]}>
        <Txt variant="caption" color={tokens.muted}>
          우리 기관 기록만 봐요. 넣을지는 견적서에서 정해요.
        </Txt>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: tokens.surface, borderRadius: radius.card, borderWidth: 1, borderColor: tokens.border, overflow: 'hidden' },
  head: { paddingVertical: 12, paddingHorizontal: 14, gap: 2 },
  block: { paddingVertical: 12, paddingHorizontal: 14, gap: space.sm },
  tr: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  line: { borderTopWidth: 1, borderTopColor: tokens.border },
});
