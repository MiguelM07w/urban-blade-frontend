import React from 'react';
import { View } from 'react-native';
import { AppText, Icon } from '@/components';
import { useTheme } from '@/theme';
import { useServiceQuote } from '@/hooks/useAppointments';
import { formatCurrency } from '@/lib/format';
import type { AppointmentQuote } from '@/types';

/** Etiqueta legible de la promoción aplicada (p. ej. "Bienvenida · −20%"). */
export function promoLabel(promotion: AppointmentQuote['promotion']): string {
  if (!promotion) return '';
  if (promotion.type === 'servicio_gratis') return `${promotion.title} · ¡Gratis!`;
  if (promotion.type === 'descuento' && promotion.discountValue != null) {
    return `${promotion.title} · −${promotion.discountValue}%`;
  }
  return promotion.title;
}

interface Props {
  serviceId: string;
  basePrice: number;
  /** 'inline' para tarjetas (precio a la derecha); 'detail' para la ficha del servicio. */
  variant?: 'inline' | 'detail';
  /** Muestra la etiqueta de la promo (solo en 'detail'). */
  showPromo?: boolean;
}

/**
 * Precio de un servicio con la mejor promoción vigente aplicada (GET /appointments/quote).
 * Si no hay promo o la cotización aún no llega, cae al precio base sin romperse.
 */
export function ServicePrice({ serviceId, basePrice, variant = 'inline', showPromo = false }: Props) {
  const theme = useTheme();
  const { data: q } = useServiceQuote(serviceId);
  const hasDiscount = !!q && q.discount > 0;
  const finalPrice = q ? q.finalPrice : basePrice;
  // Mismo orden de prioridad que en Reserva: gratis > cupón canjeado > promoción.
  const badgeLabel = q?.freeService
    ? 'Servicio gratis por fidelización'
    : q?.coupon?.autoApplied
      ? `Cupón ${q.coupon.code} (canjeado)`
      : q?.promotion
        ? promoLabel(q.promotion)
        : null;

  if (variant === 'detail') {
    return (
      <View>
        <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: theme.spacing.sm }}>
          <AppText weight="bold" color={theme.colors.primary} style={{ fontSize: 20 }}>
            {formatCurrency(finalPrice)}
          </AppText>
          {hasDiscount ? (
            <AppText variant="body" muted style={{ textDecorationLine: 'line-through' }}>
              {formatCurrency(q!.basePrice)}
            </AppText>
          ) : null}
        </View>
        {hasDiscount && showPromo && badgeLabel ? (
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 6,
              marginTop: 8,
              alignSelf: 'flex-start',
              backgroundColor: theme.colors.primarySoft,
              borderRadius: theme.radius.sm,
              paddingHorizontal: theme.spacing.md,
              paddingVertical: 6,
            }}
          >
            <Icon name="gift" size={13} color={theme.colors.primary} />
            <AppText variant="caption" color={theme.colors.primary} weight="semibold">
              {badgeLabel}
            </AppText>
          </View>
        ) : null}
      </View>
    );
  }

  // inline (tarjetas): precio final destacado; si hay descuento, base tachado encima.
  if (hasDiscount) {
    return (
      <View style={{ alignItems: 'flex-end' }}>
        <AppText variant="caption" muted style={{ textDecorationLine: 'line-through' }}>
          {formatCurrency(q!.basePrice)}
        </AppText>
        <AppText weight="bold" color={theme.colors.primary}>
          {formatCurrency(q!.finalPrice)}
        </AppText>
      </View>
    );
  }
  return (
    <AppText weight="bold" color={theme.colors.primary}>
      {formatCurrency(finalPrice)}
    </AppText>
  );
}
