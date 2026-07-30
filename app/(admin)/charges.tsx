import React, { useEffect, useMemo, useRef, useState } from 'react';
import { View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { AppText, Badge, Card, EmptyState, Pagination, Skeleton } from '@/components';
import { AdminScreen } from '@/features/admin/AdminScreen';
import { useTheme } from '@/theme';
import { usePendingTickets } from '@/hooks/usePayments';
import { useReceipt } from '@/hooks/useEngagement';
import { CobrarTicketModal } from '@/features/payments/CobrarTicketModal';
import { formatCurrency, formatLongDate } from '@/lib/format';
import type { Ticket } from '@/types';

const PAGE_SIZE = 10;

const amountOf = (t: Ticket): number => (typeof t.price === 'number' ? t.price : t.total ?? 0);
const clientNameOf = (t: Ticket): string =>
  typeof t.client === 'object' && t.client ? t.client.name : 'Cliente';
const ticketDate = (t: Ticket): string => t.serviceDate ?? t.date ?? t.completedAt ?? t.createdAt;

/**
 * Cola de cobro (admin): tickets pendientes de citas completadas y atenciones de fila.
 * Fuente de verdad de "qué falta cobrar" — no depende solo del push (best-effort).
 * Si llega con `?ticketId=` (desde una notificación aviso_admin), abre ese cobro directo.
 */
export default function AdminChargesScreen() {
  const theme = useTheme();
  const router = useRouter();
  const params = useLocalSearchParams<{ ticketId?: string; guestName?: string }>();
  const { data, isLoading, refetch } = usePendingTickets();
  const items = data ?? [];

  const [selected, setSelected] = useState<Ticket | null>(null);
  const [displayName, setDisplayName] = useState<string | undefined>();

  const [page, setPage] = useState(1);
  const totalPages = Math.max(1, Math.ceil(items.length / PAGE_SIZE));
  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [page, totalPages]);
  const pageItems = useMemo(() => items.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE), [items, page]);

  // El ticket de la notificación puede no estar (aún) en la lista de la cola; si no
  // aparece ahí, lo pedimos directo.
  const notInList = !!params.ticketId && !items.some((t) => t._id === params.ticketId);
  const directTicket = useReceipt(notInList ? params.ticketId : undefined);

  const autoOpened = useRef(false);
  useEffect(() => {
    if (!params.ticketId || autoOpened.current) return;
    const candidate = items.find((t) => t._id === params.ticketId) ?? directTicket.data;
    if (candidate) {
      autoOpened.current = true;
      setSelected(candidate);
      setDisplayName(params.guestName);
    }
  }, [params.ticketId, params.guestName, items, directTicket.data]);

  const openTicket = (t: Ticket) => {
    setSelected(t);
    setDisplayName(undefined);
  };

  return (
    <AdminScreen title="Cobros pendientes" subtitle="Citas y atenciones de fila" onBack={() => router.back()}>
      {isLoading ? (
        <Skeleton height={90} radius={theme.radius.lg} />
      ) : items.length === 0 ? (
        <EmptyState icon="cash" title="Sin cobros pendientes" message="Los tickets por cobrar aparecerán aquí." />
      ) : (
        <>
        {pageItems.map((t) => (
          <Card key={t._id} style={{ marginBottom: theme.spacing.md }} onPress={() => openTicket(t)}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <View style={{ flex: 1, paddingRight: theme.spacing.md }}>
                <AppText variant="subtitle" numberOfLines={1}>
                  {clientNameOf(t)}
                </AppText>
                <AppText variant="caption" muted numberOfLines={1}>
                  {t.ticketNumber ? `${t.ticketNumber} · ` : ''}
                  {formatLongDate(ticketDate(t))}
                </AppText>
              </View>
              <View style={{ alignItems: 'flex-end', gap: 6 }}>
                <AppText variant="subtitle" color={theme.colors.primary}>
                  {formatCurrency(amountOf(t))}
                </AppText>
                <Badge label="Pendiente" tone="warning" icon="clock" />
              </View>
            </View>
          </Card>
        ))}
        <Pagination page={page} totalPages={totalPages} onChange={setPage} totalItems={items.length} pageSize={PAGE_SIZE} />
        </>
      )}

      <CobrarTicketModal
        ticket={selected}
        displayName={displayName}
        onClose={() => {
          setSelected(null);
          setDisplayName(undefined);
        }}
        onPaid={() => refetch()}
      />
    </AdminScreen>
  );
}
