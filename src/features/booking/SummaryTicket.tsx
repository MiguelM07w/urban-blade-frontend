import React from 'react';
import { View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { AppText, Icon } from '@/components';
import { useTheme } from '@/theme';
import { formatCurrency, formatDuration, formatLongDate } from '@/lib/format';
import { PerforatedDivider } from './PerforatedDivider';
import type { AppointmentQuote, Barber, Service } from '@/types';

function initials(name?: string): string {
  if (!name) return '?';
  const parts = name.trim().split(/\s+/);
  return ((parts[0]?.[0] ?? '') + (parts[1]?.[0] ?? '')).toUpperCase();
}

// Patrón decorativo tipo código de barras — puramente estético, no codifica nada real.
const BARCODE_WIDTHS = [2, 1, 3, 1, 2, 4, 1, 2, 3, 1, 1, 4, 2, 1, 3, 2, 1, 4, 1, 2, 3, 1, 2, 1, 4, 1, 3, 2, 1, 2];

interface Props {
  service?: Service;
  barber?: Barber;
  date?: string;
  time?: string;
  quote?: AppointmentQuote;
}

/** Resumen final con lenguaje de "boleto/ticket": encabezado, cortes perforados, código de barras. */
export function SummaryTicket({ service, barber, date, time, quote }: Props) {
  const theme = useTheme();
  const basePrice = quote?.basePrice ?? service?.price ?? 0;
  const finalPrice = quote?.finalPrice ?? service?.price ?? 0;
  const hasDiscount = finalPrice < basePrice - 0.001;

  return (
    <View
      style={{
        borderRadius: theme.radius.xl,
        overflow: 'hidden',
        backgroundColor: theme.colors.surface,
        borderWidth: 1,
        borderColor: theme.colors.border,
        ...theme.shadow.card,
      }}
    >
      {/* Encabezado */}
      <LinearGradient colors={theme.gradients.hero} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ padding: theme.spacing.lg }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.md }}>
          <View style={{ width: 44, height: 44, borderRadius: 22, overflow: 'hidden' }}>
            <LinearGradient colors={theme.gradients.gold} style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
              <AppText weight="bold" color={theme.colors.onPrimary} style={{ fontSize: 14 }}>
                {initials(barber?.user?.name)}
              </AppText>
            </LinearGradient>
          </View>
          <View style={{ flex: 1 }}>
            <AppText weight="bold" numberOfLines={1}>
              {service?.name ?? '—'}
            </AppText>
            <AppText variant="caption" muted numberOfLines={1}>
              con {barber?.user?.name ?? '—'}
              {service ? ` · ${formatDuration(service.duration)}` : ''}
            </AppText>
          </View>
        </View>
      </LinearGradient>

      <View style={{ padding: theme.spacing.lg }}>
        {/* Fecha + hora */}
        <View style={{ flexDirection: 'row' }}>
          <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Icon name="calendar" size={14} color={theme.colors.primary} />
            <AppText variant="caption" muted numberOfLines={1}>
              {date ? formatLongDate(date) : '—'}
            </AppText>
          </View>
          <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Icon name="clock" size={14} color={theme.colors.primary} />
            <AppText variant="caption" muted>
              {time ?? '—'}
            </AppText>
          </View>
        </View>

        <View style={{ marginVertical: theme.spacing.md }}>
          <PerforatedDivider />
        </View>

        {/* Precio */}
        {hasDiscount ? (
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 3 }}>
            <AppText variant="body" muted>
              Subtotal
            </AppText>
            <AppText variant="body" muted style={{ textDecorationLine: 'line-through' }}>
              {formatCurrency(basePrice)}
            </AppText>
          </View>
        ) : null}
        {quote?.freeService ? (
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 3 }}>
            <AppText variant="body" color={theme.colors.success} numberOfLines={1} style={{ flex: 1, paddingRight: theme.spacing.md }}>
              Servicio gratis por fidelización
            </AppText>
            <Icon name="gift" size={14} color={theme.colors.success} />
          </View>
        ) : (
          <>
            {quote?.promotion ? (
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 3 }}>
                <AppText variant="body" color={theme.colors.success} numberOfLines={1} style={{ flex: 1, paddingRight: theme.spacing.md }}>
                  {quote.promotion.title}
                </AppText>
                <Icon name="gift" size={14} color={theme.colors.success} />
              </View>
            ) : null}
            {quote?.coupon ? (
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 3 }}>
                <AppText variant="body" color={theme.colors.success}>
                  Cupón {quote.coupon.code}
                  {quote.coupon.autoApplied ? ' (canjeado)' : ''}
                </AppText>
                <AppText variant="body" weight="semibold" color={theme.colors.success}>
                  −{formatCurrency(quote.coupon.discount)}
                </AppText>
              </View>
            ) : null}
          </>
        )}

        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: theme.spacing.sm }}>
          <AppText variant="subtitle">Total</AppText>
          <AppText style={{ fontFamily: theme.fonts.heading, fontSize: 26 }} color={theme.colors.primary}>
            {formatCurrency(finalPrice)}
          </AppText>
        </View>

        <View style={{ marginTop: theme.spacing.md }}>
          <PerforatedDivider />
        </View>
      </View>

      {/* Código de barras decorativo */}
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'flex-end',
          gap: 2,
          paddingHorizontal: theme.spacing.lg,
          paddingBottom: theme.spacing.md,
        }}
      >
        {BARCODE_WIDTHS.map((w, i) => (
          <View key={i} style={{ width: w, height: 14 + (i % 3) * 5, backgroundColor: theme.colors.border }} />
        ))}
      </View>
    </View>
  );
}
