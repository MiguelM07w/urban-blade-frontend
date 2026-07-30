import React, { useEffect, useMemo, useState } from 'react';
import { Alert, View } from 'react-native';
import { useRouter } from 'expo-router';
import { AppText, Badge, Button, Card, EmptyState, Icon, Pagination, Skeleton, useToast } from '@/components';
import { AdminScreen } from '@/features/admin/AdminScreen';
import { useTheme } from '@/theme';
import { useAllPayments, useRefundPayment } from '@/hooks/usePayments';
import { asArray } from '@/lib/collection';
import { formatCurrency, formatLongDate } from '@/lib/format';
import { PAYMENT_METHOD_LABELS, PAYMENT_STATUS_LABELS, type Payment } from '@/types';

const PAGE_SIZE = 10;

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

export default function AdminPaymentsScreen() {
  const theme = useTheme();
  const router = useRouter();
  const toast = useToast();
  const { data, isLoading } = useAllPayments();
  const refund = useRefundPayment();
  const items = asArray<Payment>(data);

  const [page, setPage] = useState(1);
  const totalPages = Math.max(1, Math.ceil(items.length / PAGE_SIZE));
  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [page, totalPages]);
  const pageItems = useMemo(() => items.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE), [items, page]);

  const confirmRefund = (p: Payment) => {
    const card = p.method === 'stripe';
    Alert.alert(
      'Reembolsar pago',
      card
        ? 'Se devolverá el dinero a la tarjeta del cliente en Stripe (irreversible). El ticket vuelve a pendiente. ¿Continuar?'
        : 'El reembolso en efectivo se hace en persona; aquí solo se marca. El ticket vuelve a pendiente. ¿Continuar?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Reembolsar',
          style: 'destructive',
          onPress: async () => {
            try {
              await refund.mutateAsync(p);
              toast.showSuccess('Pago reembolsado. El ticket vuelve a pendiente.');
            } catch (e) {
              toast.showError(e);
            }
          },
        },
      ],
    );
  };

  return (
    <AdminScreen title="Pagos" subtitle="Historial y reembolsos" onBack={() => router.back()}>
      {isLoading ? (
        <Skeleton height={90} radius={theme.radius.lg} />
      ) : items.length === 0 ? (
        <EmptyState icon="cash" title="Sin pagos" message="Los cobros aparecerán aquí." />
      ) : (
        <>
        {pageItems.map((p) => {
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
                  <Badge label={PAYMENT_STATUS_LABELS[p.status]} tone={statusTone(p.status)} icon={statusIcon(p.status)} />
                </View>
              </View>

              {p.status === 'pagado' ? (
                <Button
                  title="Reembolsar"
                  icon="refresh"
                  variant="ghost"
                  size="sm"
                  fullWidth={false}
                  style={{ alignSelf: 'flex-start', marginTop: theme.spacing.sm }}
                  loading={refund.isPending && refund.variables?._id === p._id}
                  onPress={() => confirmRefund(p)}
                />
              ) : null}
            </Card>
          );
        })}
        <Pagination page={page} totalPages={totalPages} onChange={setPage} totalItems={items.length} pageSize={PAGE_SIZE} />
        </>
      )}
    </AdminScreen>
  );
}
