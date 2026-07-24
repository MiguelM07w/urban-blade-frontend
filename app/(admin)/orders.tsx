import React, { useState } from 'react';
import { Alert, View } from 'react-native';
import { useRouter } from 'expo-router';
import { AppText, Badge, Button, Card, EmptyState, IconButton, Skeleton, useToast } from '@/components';
import { AdminScreen } from '@/features/admin/AdminScreen';
import { useTheme } from '@/theme';
import { useAllOrders, useCancelOrder, useOrderPickedUp, useOrderReady } from '@/hooks/useOrders';
import { CounterSaleModal } from '@/features/orders/CounterSaleModal';
import { orderIcon, orderTone } from '@/features/orders/status';
import { asArray } from '@/lib/collection';
import { formatCurrency, formatLongDate } from '@/lib/format';
import { ORDER_STATUS_LABELS, type Order } from '@/types';

export default function AdminOrdersScreen() {
  const theme = useTheme();
  const router = useRouter();
  const toast = useToast();
  const { data, isLoading } = useAllOrders();
  const ready = useOrderReady();
  const pickedUp = useOrderPickedUp();
  const cancel = useCancelOrder();
  const [saleOpen, setSaleOpen] = useState(false);
  const items = asArray<Order>(data);

  const run = async (fn: () => Promise<unknown>, ok: string) => {
    try {
      await fn();
      toast.showSuccess(ok);
    } catch (e) {
      toast.showError(e);
    }
  };

  const confirmCancel = (o: Order) =>
    Alert.alert('Cancelar pedido', `¿Cancelar ${o.orderNumber}? Si estaba pagado, se devuelve el stock.`, [
      { text: 'No', style: 'cancel' },
      { text: 'Sí, cancelar', style: 'destructive', onPress: () => run(() => cancel.mutateAsync(o._id), 'Pedido cancelado.') },
    ]);

  return (
    <AdminScreen
      title="Pedidos"
      subtitle="Compras de productos"
      onBack={() => router.back()}
      right={<IconButton icon="add" variant="solid" onPress={() => setSaleOpen(true)} />}
    >
      {isLoading ? (
        <Skeleton height={110} radius={theme.radius.lg} />
      ) : items.length === 0 ? (
        <EmptyState
          icon="store"
          title="Sin pedidos"
          message="Las compras online y las ventas de mostrador aparecerán aquí."
          actionLabel="Venta en mostrador"
          actionIcon="add"
          onAction={() => setSaleOpen(true)}
        />
      ) : (
        items.map((o) => {
          const units = o.items.reduce((n, i) => n + i.quantity, 0);
          return (
            <Card key={o._id} style={{ marginBottom: theme.spacing.md }}>
              <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                <View style={{ flex: 1, paddingRight: theme.spacing.md }}>
                  <AppText variant="subtitle">{o.orderNumber}</AppText>
                  <AppText variant="caption" muted numberOfLines={1}>
                    {units} {units === 1 ? 'producto' : 'productos'} · {o.channel === 'mostrador' ? 'Mostrador' : 'Online'} · {formatLongDate(o.createdAt)}
                  </AppText>
                  <View style={{ marginTop: 8 }}>
                    <Badge label={ORDER_STATUS_LABELS[o.status]} tone={orderTone(o.status)} icon={orderIcon(o.status)} />
                  </View>
                </View>
                <AppText variant="subtitle" color={theme.colors.primary}>
                  {formatCurrency(o.total)}
                </AppText>
              </View>

              {o.status === 'pagada' || o.status === 'lista' || o.status === 'pendiente_pago' ? (
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.sm, marginTop: theme.spacing.md }}>
                  {o.status === 'pagada' ? (
                    <Button
                      title="Marcar lista"
                      icon="checkCircle"
                      size="sm"
                      fullWidth={false}
                      loading={ready.isPending && ready.variables === o._id}
                      onPress={() => run(() => ready.mutateAsync(o._id), 'Marcada como lista. Se avisó al cliente.')}
                    />
                  ) : null}
                  {o.status === 'lista' ? (
                    <Button
                      title="Entregar"
                      icon="doubleCheck"
                      size="sm"
                      fullWidth={false}
                      loading={pickedUp.isPending && pickedUp.variables === o._id}
                      onPress={() => run(() => pickedUp.mutateAsync(o._id), 'Marcada como recogida.')}
                    />
                  ) : null}
                  <Button
                    title="Cancelar"
                    icon="close"
                    variant="ghost"
                    size="sm"
                    fullWidth={false}
                    loading={cancel.isPending && cancel.variables === o._id}
                    onPress={() => confirmCancel(o)}
                  />
                </View>
              ) : null}
            </Card>
          );
        })
      )}

      <CounterSaleModal visible={saleOpen} onClose={() => setSaleOpen(false)} />
    </AdminScreen>
  );
}
