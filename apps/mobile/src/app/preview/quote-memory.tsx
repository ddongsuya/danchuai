// 예시 화면: 받은 요청 화면 안의 "견적서 초안"과 "비슷한 지난 견적" 카드를 로그인 없이 본다(지어낸 값만, 단추를 부르지 않는다).
// 미리보기 빌드에서만 열고 실제 서비스에서는 숨긴다(previewOpen). ?state=few|off 로 카드가 없는 모습도 본다.
import { useLocalSearchParams } from 'expo-router';
import { Info } from 'phosphor-react-native';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { NotFound } from '@/components/chat/NotFound';
import { DanchuLabView } from '@/components/lab/DanchuLab';
import { QuoteDraft } from '@/components/lab/QuoteDraftCard';
import { QuoteMemoryCard } from '@/components/lab/QuoteMemoryCard';
import { Txt } from '@/components/ui/Txt';
import { fonts, radius, space, tokens } from '@/constants/theme';
import { previewOpen, SAMPLE_CARD, SAMPLE_ITEM, SAMPLE_STATES, sampleDraft, type SampleState } from '@/lib/quoteMemorySample';

const isState = (v: unknown): v is SampleState => SAMPLE_STATES.some((s) => s.key === v);

export default function QuoteMemoryPreview() {
  const { state: param } = useLocalSearchParams<{ state?: string }>();
  const [state, setState] = useState<SampleState>(isState(param) ? param : 'card');
  if (!previewOpen()) return <NotFound label="요청을 찾을 수 없어요" />;

  const now = SAMPLE_STATES.find((s) => s.key === state)!;
  const top = (
    <View style={{ gap: space.sm }}>
      <View style={styles.banner}>
        <Info size={16} color={tokens.muted} />
        <Txt variant="caption" color={tokens.muted} style={{ flex: 1 }}>
          예시 화면이에요. 값은 모두 지어낸 예시예요.
        </Txt>
      </View>
      <View style={styles.seg} accessibilityRole="tablist">
        {SAMPLE_STATES.map((s) => {
          const on = s.key === state;
          return (
            <Pressable
              key={s.key}
              accessibilityRole="tab"
              accessibilityState={{ selected: on }}
              onPress={() => setState(s.key)}
              style={[styles.segItem, on && styles.segOn]}
            >
              <Txt variant="caption" color={on ? tokens.text : tokens.muted} style={on ? { fontFamily: fonts.semibold } : undefined}>
                {s.label}
              </Txt>
            </Pressable>
          );
        })}
      </View>
    </View>
  );

  const memory = now.key === 'card' ? (
    <QuoteMemoryCard data={SAMPLE_CARD} />
  ) : (
    <View style={styles.none}>
      <Txt variant="caption" color={tokens.muted}>
        {now.note}
      </Txt>
    </View>
  );

  // 예시 견적서는 단추에 없어서 열기를 눌러도 아무 일도 하지 않는다
  const draft = <QuoteDraft no={SAMPLE_ITEM.no} make={sampleDraft} open={() => undefined} />;
  return <DanchuLabView it={SAMPLE_ITEM} draft={draft} memory={memory} top={top} />;
}

const styles = StyleSheet.create({
  banner: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 10, paddingHorizontal: 14, borderRadius: radius.inner, backgroundColor: tokens.sunken },
  seg: { flexDirection: 'row', padding: 3, borderRadius: radius.pill, backgroundColor: tokens.sunken },
  segItem: { flex: 1, height: 32, alignItems: 'center', justifyContent: 'center', borderRadius: radius.pill },
  segOn: { backgroundColor: tokens.surface, borderWidth: 1, borderColor: tokens.border },
  none: { paddingVertical: 14, paddingHorizontal: 14, borderRadius: radius.card, borderWidth: 1, borderStyle: 'dashed', borderColor: tokens.border },
});
