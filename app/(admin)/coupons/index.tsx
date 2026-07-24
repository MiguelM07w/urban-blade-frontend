import React from 'react';
import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { AppText, Badge, EmptyState, Icon, IconButton, Skeleton } from '@/components';
import { AdminScreen } from '@/features/admin/AdminScreen';
import { useTheme } from '@/theme';
import { useCoupons } from '@/hooks/useEngagement';
import { COUPON_DISCOUNT_LABELS, type Coupon } from '@/types';
import { formatCurrency, formatShortDate } from '@/lib/format';

/** Valor del cupón como etiqueta corta: "−20%", "−$10" o "Gratis". */
function couponValueLabel(c: Coupon): string {
  if (c.discountType === 'porcentaje') return `−${c.discountValue}%`;
  if (c.discountType === 'monto_fijo') return `−${formatCurrency(c.discountValue)}`;
  return 'Gratis';
}

export default function AdminCouponsList() {
  const theme = useTheme();
  const router = useRouter();
  const { data, isLoading } = useCoupons();

  const MetaChip = ({ icon, text }: { icon: 'calendar' | 'person' | 'refresh'; text: string }) => (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        backgroundColor: theme.colors.surfaceAlt,
        borderRadius: theme.radius.sm,
        paddingHorizontal: 8,
        paddingVertical: 4,
      }}
    >
      <Icon name={icon} size={12} color={theme.colors.textMuted} />
      <AppText variant="caption" muted>
        {text}
      </AppText>
    </View>
  );

  return (
    <AdminScreen
      title="Cupones"
      subtitle="Descuentos y beneficios"
      onBack={() => router.back()}
      right={<IconButton icon="add" variant="solid" onPress={() => router.push('/(admin)/coupons/form' as never)} />}
    >
      {isLoading ? (
        <Skeleton height={96} />
      ) : !data || data.length === 0 ? (
        <EmptyState icon="medal" title="Sin cupones" message="Crea códigos de descuento para tus clientes." actionLabel="Crear cupón" actionIcon="add" onAction={() => router.push('/(admin)/coupons/form' as never)} />
      ) : (
        data.map((c) => {
          const inactive = c.isActive === false;
          return (
            <View
              key={c._id}
              style={{
                flexDirection: 'row',
                borderRadius: theme.radius.lg,
                borderWidth: 1,
                borderColor: theme.colors.border,
                backgroundColor: theme.colors.surface,
                overflow: 'hidden',
                marginBottom: theme.spacing.md,
                opacity: inactive ? 0.55 : 1,
              }}
            >
              {/* Talón izquierdo con el valor */}
              <View
                style={{
                  width: 104,
                  paddingVertical: theme.spacing.lg,
                  paddingHorizontal: theme.spacing.sm,
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: theme.colors.primarySoft,
                  borderRightWidth: 1.5,
                  borderRightColor: theme.colors.border,
                  borderStyle: 'dashed',
                }}
              >
                <Icon name="cash" size={18} color={theme.colors.primary} />
                <AppText weight="heavy" color={theme.colors.primary} style={{ fontSize: 20, marginTop: 4 }} numberOfLines={1}>
                  {couponValueLabel(c)}
                </AppText>
              </View>

              {/* Contenido */}
              <View style={{ flex: 1, padding: theme.spacing.md }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                  <AppText variant="subtitle" color={theme.colors.primary} numberOfLines={1} style={{ flex: 1, paddingRight: theme.spacing.sm }}>
                    {c.code}
                  </AppText>
                  {inactive ? (
                    <Badge label="Inactivo" tone="neutral" />
                  ) : (
                    <Badge label={COUPON_DISCOUNT_LABELS[c.discountType]} tone="primary" />
                  )}
                </View>

                {c.description ? (
                  <AppText variant="caption" muted style={{ marginTop: 4 }} numberOfLines={2}>
                    {c.description}
                  </AppText>
                ) : null}

                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: theme.spacing.sm }}>
                  <MetaChip icon="calendar" text={`Vence ${formatShortDate(c.expiresAt)}`} />
                  {c.minVisitsRequired ? <MetaChip icon="person" text={`${c.minVisitsRequired}+ visitas`} /> : null}
                  {c.maxUses ? <MetaChip icon="refresh" text={`${c.maxUses} usos`} /> : null}
                </View>
              </View>
            </View>
          );
        })
      )}
    </AdminScreen>
  );
}
