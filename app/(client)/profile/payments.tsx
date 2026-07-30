import React from 'react';
import { View } from 'react-native';
import { AppText, BackHeader, Badge, Card, EmptyState, errorMessage, Icon, Screen, SkeletonList } from '@/components';
import { useTheme } from '@/theme';
import { useCurrentUserId } from '@/hooks/useProfile';
import { usePaymentHistory } from '@/hooks/usePayments';
import { asArray } from '@/lib/collection';
import { formatCurrency, formatLongDate } from '@/lib/format';
import { PAYMENT_METHOD_LABELS, PAYMENT_STATUS_LABELS, type Payment } from '@/types';

const ticketNumberOf = (p: Payment): string | undefined =>
  typeof p.ticket === 'object' && p.ticket ? p.ticket.ticketNumber : undefined;

function statusTone(status: Payment['status']): 'success' | 'neutral' | 'warning' {
  if (status === 'pagado') return 'success';
  if (status === 'reembolsado') return 'neutral';
  return 'warning';
}
function statusIcon(status: Payment['status']): 'doubleCheck' | 'refresh' | 'clock' {
  if (status === 'pagado') return 'doubleCheck';
  if (status === 'reembolsado') return 'refresh';
  return 'clock';
}

export default function PaymentsScreen() {
  const theme = useTheme();
  const userId = useCurrentUserId();
  const { data, isLoading, isError, error, refetch } = usePaymentHistory(userId);
  const items = asArray<Payment>(data);

  if (isLoading) {
    return (
      <Screen scroll>
        <BackHeader title="Pagos" />
        <SkeletonList count={4} />
      </Screen>
    );
  }
  if (isError) {
    return (
      <Screen scroll>
        <BackHeader title="Pagos" />
        <EmptyState
          icon="warning"
          title="No pudimos cargar tus pagos"
          message={errorMessage(error)}
          actionLabel="Reintentar"
          actionIcon="refresh"
          onAction={() => refetch()}
        />
      </Screen>
    );
  }
  if (items.length === 0) {
    return (
      <Screen scroll>
        <BackHeader title="Pagos" />
        <EmptyState
          icon="cash"
          title="Sin pagos"
          message="Aquí verás tus pagos cuando saldes un recibo."
        />
      </Screen>
    );
  }

  return (
    <Screen scroll>
      <BackHeader title="Pagos" />

      {items.map((p) => {
        const ticketNo = ticketNumberOf(p);
        const date = p.paidAt ?? p.createdAt;
        return (
          <Card key={p._id} style={{ marginBottom: theme.spacing.md }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.md, flex: 1 }}>
                <View
                  style={{
                    width: 42,
                    height: 42,
                    borderRadius: 14,
                    backgroundColor: theme.colors.primarySoft,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Icon name="cash" size={20} color={theme.colors.primary} />
                </View>
                <View style={{ flex: 1 }}>
                  <AppText variant="subtitle">{PAYMENT_METHOD_LABELS[p.method]}</AppText>
                  <AppText variant="caption" muted numberOfLines={1}>
                    {ticketNo ? `Ticket ${ticketNo} · ` : ''}
                    {formatLongDate(date)}
                  </AppText>
                </View>
              </View>
              <View style={{ alignItems: 'flex-end', gap: 6 }}>
                <AppText variant="subtitle" color={theme.colors.primary}>
                  {formatCurrency(p.amount)}
                </AppText>
                <Badge
                  label={PAYMENT_STATUS_LABELS[p.status]}
                  tone={statusTone(p.status)}
                  icon={statusIcon(p.status)}
                />
              </View>
            </View>
          </Card>
        );
      })}
    </Screen>
  );
}
