import React, { useState } from 'react';
import { Pressable, Share, View } from 'react-native';
import { AppText, BackHeader, Badge, Button, Card, EmptyState, errorMessage, Icon, Input, Screen, SkeletonList, useToast } from '@/components';
import { useTheme, useThemedStyles } from '@/theme';
import { useCurrentUserId } from '@/hooks/useProfile';
import {
  useApplyReferral,
  useCoupons,
  useLoyalty,
  useRedeemCoupon,
  useRedeemFreeService,
} from '@/hooks/useEngagement';
import { LOYALTY_LEVEL_LABELS, type LoyaltyLevel } from '@/types';
import { formatShortDate } from '@/lib/format';
import { makeEngagementStyles } from '@/styles/engagement.styles';

// Umbrales de nivel (backend): bronce 0–199 · plata 200–499 · oro 500–999 · platino 1000+
const TIERS: Array<{ level: LoyaltyLevel; min: number; nextAt: number | null }> = [
  { level: 'bronce', min: 0, nextAt: 200 },
  { level: 'plata', min: 200, nextAt: 500 },
  { level: 'oro', min: 500, nextAt: 1000 },
  { level: 'platino', min: 1000, nextAt: null },
];

function levelProgress(points: number) {
  let idx = 0;
  for (let i = 0; i < TIERS.length; i++) if (points >= TIERS[i].min) idx = i;
  const tier = TIERS[idx];
  const next = tier.nextAt == null ? null : TIERS[idx + 1]?.level ?? null;
  const ratio =
    tier.nextAt == null ? 1 : Math.max(0, Math.min(1, (points - tier.min) / (tier.nextAt - tier.min)));
  const toNext = tier.nextAt == null ? 0 : Math.max(0, tier.nextAt - points);
  return { next, ratio, toNext };
}

export default function LoyaltyScreen() {
  const theme = useTheme();
  const styles = useThemedStyles(makeEngagementStyles);
  const toast = useToast();
  const userId = useCurrentUserId();
  const { data: loyalty, isLoading, isError, error, refetch } = useLoyalty(userId);
  const coupons = useCoupons();
  const redeem = useRedeemCoupon(userId);
  const applyReferral = useApplyReferral(userId);
  const redeemFree = useRedeemFreeService(userId);
  const [code, setCode] = useState('');
  const [referral, setReferral] = useState('');

  if (isLoading) {
    return (
      <Screen scroll>
        <BackHeader title="Fidelización" />
        <SkeletonList count={3} />
      </Screen>
    );
  }
  if (isError) {
    return (
      <Screen scroll>
        <BackHeader title="Fidelización" />
        <EmptyState icon="warning" title="No pudimos cargar tu fidelización" message={errorMessage(error)} actionLabel="Reintentar" actionIcon="refresh" onAction={() => refetch()} />
      </Screen>
    );
  }

  const shareReferral = async () => {
    if (!loyalty?.referralCode) return;
    await Share.share({
      message: `¡Únete a Urban Blade! Usa mi código de referido ${loyalty.referralCode} y obtén beneficios. 💈`,
    });
  };

  const onRedeem = async () => {
    if (!code.trim()) return;
    try {
      await redeem.mutateAsync({ code: code.trim() });
      toast.showSuccess('¡Cupón canjeado!');
      setCode('');
    } catch (e) {
      toast.showError(e);
    }
  };

  const onApplyReferral = async () => {
    if (!referral.trim()) return;
    try {
      await applyReferral.mutateAsync({ referralCode: referral.trim() });
      toast.showSuccess('¡Código de referido aplicado! Gracias.');
      setReferral('');
    } catch (e) {
      toast.showError(e);
    }
  };

  const onRedeemFree = async () => {
    try {
      await redeemFree.mutateAsync();
      toast.showSuccess('Servicio gratis canjeado. Preséntalo en la barbería.');
    } catch (e) {
      toast.showError(e);
    }
  };

  return (
    <Screen scroll>
      <BackHeader title="Fidelización" />

      <View style={styles.hero}>
        <AppText variant="caption" muted>
          Tus puntos
        </AppText>
        <AppText weight="heavy" style={styles.bigNumber}>
          {loyalty?.points ?? 0}
        </AppText>
        {loyalty?.level ? <Badge label={`Nivel ${LOYALTY_LEVEL_LABELS[loyalty.level]}`} tone="primary" /> : null}
        <View style={{ flexDirection: 'row', gap: theme.spacing.xl, marginTop: theme.spacing.lg }}>
          <View style={{ alignItems: 'center' }}>
            <AppText variant="subtitle">{loyalty?.totalVisits ?? 0}</AppText>
            <AppText variant="caption" muted>
              Visitas
            </AppText>
          </View>
          <View style={{ alignItems: 'center' }}>
            <AppText variant="subtitle">{loyalty?.freeServicesEarned ?? 0}</AppText>
            <AppText variant="caption" muted>
              Servicios gratis
            </AppText>
          </View>
          <View style={{ alignItems: 'center' }}>
            <AppText variant="subtitle">{loyalty?.totalReferrals ?? 0}</AppText>
            <AppText variant="caption" muted>
              Referidos
            </AppText>
          </View>
        </View>
      </View>

      {/* Servicios gratis disponibles (visitas + bonos de nivel oro/platino) */}
      {(loyalty?.freeServicesEarned ?? 0) > 0 ? (
        <Card style={{ marginTop: theme.spacing.lg, borderColor: theme.colors.primary }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.md }}>
            <View style={{ width: 44, height: 44, borderRadius: 12, backgroundColor: theme.colors.primarySoft, alignItems: 'center', justifyContent: 'center' }}>
              <Icon name="gift" size={22} color={theme.colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <AppText weight="semibold">
                Tienes {loyalty!.freeServicesEarned} servicio{loyalty!.freeServicesEarned > 1 ? 's' : ''} gratis
              </AppText>
              <AppText variant="caption" muted>
                Canjéalo y preséntalo en la barbería al reservar.
              </AppText>
            </View>
          </View>
          <Button title="Canjear servicio gratis" icon="check" onPress={onRedeemFree} loading={redeemFree.isPending} style={{ marginTop: theme.spacing.md }} />
        </Card>
      ) : null}

      {/* Progreso al siguiente nivel (según puntos reales acumulados) */}
      {(() => {
        const { next, ratio, toNext } = levelProgress(loyalty?.points ?? 0);
        return (
          <Card style={{ marginTop: theme.spacing.lg }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: theme.spacing.sm }}>
              <AppText variant="label" muted>
                Progreso de nivel
              </AppText>
              {next ? (
                <Badge label={`Próximo: ${LOYALTY_LEVEL_LABELS[next]}`} tone="primary" icon="medal" />
              ) : (
                <Badge label="Nivel máximo" tone="success" icon="star" />
              )}
            </View>
            <View style={{ height: 10, borderRadius: 5, backgroundColor: theme.colors.surfaceAlt, overflow: 'hidden' }}>
              <View style={{ height: '100%', width: `${ratio * 100}%`, backgroundColor: theme.colors.primary, borderRadius: 5 }} />
            </View>
            {next ? (
              <>
                <AppText variant="caption" muted style={{ marginTop: 6 }}>
                  Te faltan {toNext} pts para {LOYALTY_LEVEL_LABELS[next]}.
                </AppText>
                {next === 'oro' || next === 'platino' ? (
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 6 }}>
                    <Icon name="gift" size={13} color={theme.colors.primary} />
                    <AppText variant="caption" color={theme.colors.primary} weight="semibold">
                      Bono al llegar: +{next === 'oro' ? 1 : 2} servicio{next === 'platino' ? 's' : ''} gratis
                    </AppText>
                  </View>
                ) : null}
              </>
            ) : (
              <AppText variant="caption" muted style={{ marginTop: 6 }}>
                ¡Alcanzaste el nivel más alto! 🏆
              </AppText>
            )}
          </Card>
        );
      })()}

      {/* Referral */}
      {loyalty?.referralCode ? (
        <>
          <AppText variant="subtitle" style={{ marginBottom: theme.spacing.md }}>
            Tu código de referido
          </AppText>
          <Pressable style={styles.referralBox} onPress={shareReferral}>
            <AppText variant="title" color={theme.colors.primary}>
              {loyalty.referralCode}
            </AppText>
            <Badge label="Compartir" tone="primary" />
          </Pressable>
        </>
      ) : null}

      {/* Aplicar código de referido de un amigo (distinto de canjear un cupón) */}
      <AppText variant="subtitle" style={{ marginTop: theme.spacing.xl, marginBottom: 4 }}>
        Ingresar código de referido
      </AppText>
      <AppText variant="caption" muted style={{ marginBottom: theme.spacing.sm }}>
        ¿Un amigo te compartió su código? Aplícalo aquí (él recibe los puntos).
      </AppText>
      <View style={{ flexDirection: 'row', gap: theme.spacing.sm, alignItems: 'flex-start' }}>
        <View style={{ flex: 1 }}>
          <Input placeholder="Código de referido" value={referral} onChangeText={setReferral} autoCapitalize="characters" />
        </View>
        <Button title="Aplicar" fullWidth={false} onPress={onApplyReferral} loading={applyReferral.isPending} />
      </View>

      {/* Redeem coupon */}
      <AppText variant="subtitle" style={{ marginTop: theme.spacing.xl, marginBottom: theme.spacing.md }}>
        Canjear cupón
      </AppText>
      <View style={{ flexDirection: 'row', gap: theme.spacing.sm, alignItems: 'flex-start' }}>
        <View style={{ flex: 1 }}>
          <Input placeholder="Código del cupón" value={code} onChangeText={setCode} autoCapitalize="characters" />
        </View>
        <Button title="Canjear" fullWidth={false} onPress={onRedeem} loading={redeem.isPending} />
      </View>

      {/* Available coupons */}
      {(coupons.data?.length ?? 0) > 0 ? (
        <>
          <AppText variant="subtitle" style={{ marginTop: theme.spacing.md, marginBottom: theme.spacing.md }}>
            Cupones disponibles
          </AppText>
          {coupons.data!.map((c) => (
            <Card key={c._id} style={{ marginBottom: theme.spacing.md }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <AppText weight="bold" color={theme.colors.primary}>
                  {c.code}
                </AppText>
                <AppText variant="caption" muted>
                  Vence {formatShortDate(c.expiresAt)}
                </AppText>
              </View>
              {c.description ? (
                <AppText variant="caption" muted style={{ marginTop: 4 }}>
                  {c.description}
                </AppText>
              ) : null}
            </Card>
          ))}
        </>
      ) : null}

      {/* History */}
      {(loyalty?.history?.length ?? 0) > 0 ? (
        <>
          <AppText variant="subtitle" style={{ marginTop: theme.spacing.xl, marginBottom: theme.spacing.sm }}>
            Movimientos
          </AppText>
          {loyalty!.history.slice(0, 20).map((h, i) => (
            <View key={i} style={styles.historyRow}>
              <View style={{ flex: 1, paddingRight: theme.spacing.md }}>
                <AppText variant="body">{h.description || h.action}</AppText>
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
