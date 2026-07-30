import React from 'react';
import { View } from 'react-native';
import { AppText, BackHeader, Badge, Card, Icon, Screen, SkeletonList } from '@/components';
import { useTheme, useThemedStyles } from '@/theme';
import { useCurrentUserId } from '@/hooks/useProfile';
import { useTrustScore, useTrustScoreHistory } from '@/hooks/useEngagement';
import { formatShortDate } from '@/lib/format';
import { TRUST_SCORE_ACTION_LABELS } from '@/types';
import { makeEngagementStyles } from '@/styles/engagement.styles';

const TIPS = [
  'Confirma tus citas con el doble check.',
  'Evita cancelaciones de último momento.',
  'Llega a tiempo a tus citas.',
  'No faltes sin avisar (no-show).',
];

export default function TrustScoreScreen() {
  const theme = useTheme();
  const styles = useThemedStyles(makeEngagementStyles);
  const userId = useCurrentUserId();
  const { data: trust, isLoading } = useTrustScore(userId);
  const history = useTrustScoreHistory(userId);

  if (isLoading) {
    return (
      <Screen scroll>
        <BackHeader title="Trust Score" />
        <SkeletonList count={3} />
      </Screen>
    );
  }

  const score = trust?.score ?? 0;
  const pct = Math.max(0, Math.min(100, score));
  const canBook = trust?.canBook !== false;

  return (
    <Screen scroll>
      <BackHeader title="Trust Score" />

      <View style={styles.hero}>
        <View style={{ width: 56, height: 56, borderRadius: 18, backgroundColor: theme.colors.primarySoft, alignItems: 'center', justifyContent: 'center', marginBottom: theme.spacing.sm, borderWidth: 1, borderColor: theme.colors.primary }}>
          <Icon name="shield" size={28} color={theme.colors.primary} />
        </View>
        <AppText variant="caption" muted>
          Tu Trust Score
        </AppText>
        <AppText weight="heavy" style={styles.bigNumber}>
          {score}
        </AppText>
        <Badge
          label={canBook ? 'Puedes reservar' : 'Reservas restringidas'}
          tone={canBook ? 'success' : 'danger'}
        />
        <View style={[styles.progressTrack, { width: '100%' }]}>
          <View style={[styles.progressFill, { width: `${pct}%` }]} />
        </View>
      </View>

      <Card style={{ marginBottom: theme.spacing.lg }}>
        <AppText variant="subtitle" style={{ marginBottom: theme.spacing.md }}>
          Cómo mejorar tu puntaje
        </AppText>
        {TIPS.map((tip, i) => (
          <View key={i} style={styles.tipRow}>
            <Icon name="checkCircle" size={16} color={theme.colors.success} />
            <AppText variant="body" muted style={{ flex: 1 }}>
              {tip}
            </AppText>
          </View>
        ))}
      </Card>

      {(history.data?.length ?? 0) > 0 ? (
        <>
          <AppText variant="subtitle" style={{ marginBottom: theme.spacing.sm }}>
            Historial
          </AppText>
          {history.data!.map((h, i) => (
            <View key={i} style={styles.historyRow}>
              <View style={{ flex: 1, paddingRight: theme.spacing.md }}>
                <AppText variant="body">{TRUST_SCORE_ACTION_LABELS[h.action] ?? h.action}</AppText>
                <AppText variant="caption" muted>
                  {formatShortDate(h.date)}
                </AppText>
              </View>
              <AppText weight="bold" color={h.pointsChanged >= 0 ? theme.colors.success : theme.colors.danger}>
                {h.pointsChanged >= 0 ? '+' : ''}
                {h.pointsChanged}
              </AppText>
            </View>
          ))}
        </>
      ) : null}

      <View style={{ height: theme.spacing.xxl }} />
    </Screen>
  );
}
