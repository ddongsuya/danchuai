// 기관: 이 요청으로 단추 견적서 초안을 만든다 (에이전트 연결 2단계, 방식 1: AI 없이 단추 코드가 만든다).
// 요청서 시험에 우리 기관 설계도의 "기본 포함" 규칙을 넣고, 금액은 단추가 계산한다. 의뢰자에게는 보이지 않는다.
// 앱은 요약만 보여 주고, 고치기와 보내기는 단추 웹에서 한다.
import { ArrowClockwise, ArrowSquareOut, FileText, WarningCircle } from 'phosphor-react-native';
import { useState } from 'react';
import { Linking, StyleSheet, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Txt } from '@/components/ui/Txt';
import { fonts, radius, space, tokens } from '@/constants/theme';
import { DANCHU_URL } from '@/lib/danchuLinks';
import { makeDanchuLabDraft } from '@/lib/marketClient';
import { appliedNote, draftHead, draftUrl, EMPTY_NOTE, wonLabel, type DraftCardData, type DraftReply } from '@/lib/quoteDraft';

type State = { kind: 'idle' } | { kind: 'busy' } | { kind: 'done'; reply: DraftReply } | { kind: 'error' };

/** make 를 바꾸면 예시 화면처럼 단추를 부르지 않고 그릴 수 있다 */
export function QuoteDraft({ no, make = makeDanchuLabDraft, open }: { no: string; make?: (no: string) => Promise<DraftReply>; open?: (url: string) => void }) {
  const [state, setState] = useState<State>({ kind: 'idle' });
  const run = async () => {
    setState({ kind: 'busy' });
    try {
      setState({ kind: 'done', reply: await make(no) });
    } catch {
      setState({ kind: 'error' });
    }
  };

  if (state.kind === 'done' && state.reply.card) return <QuoteDraftCard data={state.reply.card} open={open} />;

  return (
    <View style={styles.card} accessibilityLabel="견적서 초안">
      <View style={styles.block}>
        <Txt variant="small" style={{ fontFamily: fonts.semibold }}>
          견적서 초안
        </Txt>
        <Txt variant="caption" color={tokens.muted}>
          요청서 시험에 우리 기관 설계도의 기본 포함 규칙을 넣어 만들어요. 의뢰자에게는 보이지 않아요.
        </Txt>
      </View>
      <View style={[styles.block, styles.line]}>
        {state.kind === 'done' && !state.reply.card ? (
          <Txt variant="caption" color={tokens.muted}>
            {EMPTY_NOTE[state.reply.reason]}
          </Txt>
        ) : (
          <>
            {state.kind === 'error' && (
              <View style={styles.tr} accessibilityRole="alert">
                <WarningCircle size={16} weight="fill" color={tokens.danger} />
                <Txt variant="caption" color={tokens.danger} style={{ flex: 1, fontFamily: fonts.semibold }}>
                  초안을 만들지 못했어요
                </Txt>
              </View>
            )}
            <Button
              title={state.kind === 'error' ? '다시 만들기' : '견적서 초안 만들기'}
              kind="line"
              icon={state.kind === 'error' ? <ArrowClockwise size={14} color={tokens.text} /> : <FileText size={16} color={tokens.text} />}
              loading={state.kind === 'busy'}
              onPress={() => void run()}
            />
          </>
        )}
      </View>
    </View>
  );
}

export function QuoteDraftCard({ data, open = (u) => void Linking.openURL(u) }: { data: DraftCardData; open?: (url: string) => void }) {
  const url = draftUrl(DANCHU_URL, data);
  const note = appliedNote(data);
  return (
    <View style={styles.card} accessibilityLabel="견적서 초안">
      <View style={styles.block}>
        <Txt variant="small" style={{ fontFamily: fonts.semibold }}>
          {draftHead(data)}
        </Txt>
        {data.docNo && (
          <Txt variant="caption" color={tokens.muted} tabular>
            {data.docNo}
          </Txt>
        )}
      </View>

      <View style={styles.line}>
        <Row k="시험" v={`${data.tests}개`} />
        <Row k="단추 계산 합계 (부가세 포함)" v={wonLabel(data.grand)} line />
        {data.manualNeeded.length > 0 && <Row k="금액 넣을 줄" v={`${data.manualNeeded.length}개`} line />}
      </View>
      {data.manualNeeded.length > 0 && (
        <View style={[styles.block, styles.line]}>
          <Txt variant="caption" color={tokens.muted}>
            시험 목록과 단가표에 금액이 없어요. 단추에서 넣어 주세요.
          </Txt>
          {data.manualNeeded.map((n, i) => (
            <Txt key={`${i}:${n}`} variant="small">
              {n}
            </Txt>
          ))}
        </View>
      )}

      <View style={[styles.block, styles.line]}>
        <Txt variant="caption" color={tokens.muted}>
          넣은 기본 포함 규칙
        </Txt>
        {note ? (
          <Txt variant="small" color={tokens.muted}>
            {note}
          </Txt>
        ) : (
          data.applied!.map((a, i) => <Item key={`a${i}`} line={a} />)
        )}
      </View>

      {data.chips.length > 0 && (
        <View style={[styles.block, styles.line]}>
          <Txt variant="caption" color={tokens.muted}>
            견적서에서 고를 것
          </Txt>
          {data.chips.map((a, i) => (
            <Item key={`c${i}`} line={a} />
          ))}
        </View>
      )}

      <View style={[styles.block, styles.line]}>
        {url && <Button title="단추에서 열어 고치기" kind="ink" icon={<ArrowSquareOut size={16} color={tokens.onInk} />} onPress={() => open(url)} />}
        <Txt variant="caption" color={tokens.muted}>
          의뢰자에게는 아직 보이지 않아요. 보내기 전에 단추에서 확인해요.
        </Txt>
      </View>
    </View>
  );
}

function Item({ line }: { line: { test: string; label: string } }) {
  return (
    <View style={{ gap: 2 }}>
      <Txt variant="small">{line.label}</Txt>
      <Txt variant="caption" color={tokens.muted}>
        {line.test}
      </Txt>
    </View>
  );
}

function Row({ k, v, line }: { k: string; v: string; line?: boolean }) {
  return (
    <View style={[styles.tr, styles.pad, line && styles.line]}>
      <Txt variant="small" color={tokens.muted} style={{ flex: 1 }}>
        {k}
      </Txt>
      <Txt variant="small" tabular style={{ fontFamily: fonts.semibold }}>
        {v}
      </Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: tokens.surface, borderRadius: radius.card, borderWidth: 1, borderColor: tokens.border, overflow: 'hidden' },
  block: { paddingVertical: 12, paddingHorizontal: 14, gap: space.sm },
  pad: { paddingVertical: 11, paddingHorizontal: 14 },
  tr: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  line: { borderTopWidth: 1, borderTopColor: tokens.border },
});
