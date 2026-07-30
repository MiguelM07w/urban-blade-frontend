import React from 'react';
import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { AppText, BackHeader, Badge, Card, EmptyState, errorMessage, Icon, Screen, SkeletonList } from '@/components';
import { useTheme } from '@/theme';
import { useMyOrders } from '@/hooks/useOrders';
import { asArray } from '@/lib/collection';
import { orderIcon, orderTone } from '@/features/orders/status';
import { formatCurrency, formatLongDate } from '@/lib/format';
import { ORDER_STATUS_LABELS, type Order } from '@/types';

export default function MyOrdersScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { data, isLoading, isError, error, refetch } = useMyOrders();
  const items = asArray<Order>(data);

  if (isLoading) {
    return (
      <Screen scroll>
        <BackHeader title="Mis compras" />
        <SkeletonList count={3} />
      </Screen>
    );
  }
  if (isError) {
    return (
      <Screen scroll>
        <BackHeader title="Mis compras" />
        <EmptyState
          icon="warning"
          title="No pudimos cargar tus compras"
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
        <BackHeader title="Mis compras" />
        <EmptyState
          icon="store"
          title="Sin compras"
          message="Tus compras de productos aparecerán aquí."
          actionLabel="Ir a la tienda"
          actionIcon="store"
          onAction={() => router.replace('/(client)/store')}
        />
      </Screen>
    );
  }

  return (
    <Screen scroll>
      <BackHeader title="Mis compras" />

      {items.map((o) => {
        const units = o.items.reduce((n, i) => n + i.quantity, 0);
        return (
          <Card key={o._id} style={{ marginBottom: theme.spacing.md }} onPress={() => router.push(`/(client)/orders/${o._id}`)}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <View style={{ flex: 1, paddingRight: theme.spacing.md }}>
                <AppText variant="subtitle">{o.orderNumber}</AppText>
                <AppText variant="caption" muted numberOfLines={1}>
                  {units} {units === 1 ? 'producto' : 'productos'} · {formatLongDate(o.createdAt)}
                </AppText>
                <View style={{ marginTop: 8 }}>
                  <Badge label={ORDER_STATUS_LABELS[o.status]} tone={orderTone(o.status)} icon={orderIcon(o.status)} />
                </View>
              </View>
              <View style={{ alignItems: 'flex-end', gap: 6 }}>
                <AppText variant="subtitle" color={theme.colors.primary}>
                  {formatCurrency(o.total)}
                </AppText>
                <Icon name="chevronRight" size={18} color={theme.colors.textMuted} />
              </View>
            </View>
          </Card>
        );
      })}
    </Screen>
  );
}
