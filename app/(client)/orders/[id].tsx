import React from 'react';
import { View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { AppText, Badge, Button, Card, EmptyState, Icon, Screen, SkeletonList, useToast } from '@/components';
import { useTheme } from '@/theme';
import { useOrder, usePayOrderCash, usePayOrderStripe } from '@/hooks/useOrders';
import { orderIcon, orderTone } from '@/features/orders/status';
import { formatCurrency } from '@/lib/format';
import { ORDER_STATUS_LABELS } from '@/types';

export default function OrderDetailScreen() {
  const theme = useTheme();
  const toast = useToast();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: order, isLoading } = useOrder(id);
  const payCash = usePayOrderCash();
  const stripe = usePayOrderStripe();

  if (isLoading) {
    return (
      <Screen>
        <SkeletonList count={3} />
      </Screen>
    );
  }
  if (!order) {
    return (
      <Screen>
        <EmptyState icon="store" title="Compra no encontrada" message="Esta compra ya no está disponible." />
      </Screen>
    );
  }

  const pending = order.status === 'pendiente_pago';

  const onCash = async () => {
    try {
      await payCash.mutateAsync(order._id);
      toast.showSuccess('Reservado. Pagas en efectivo al recoger.');
    } catch (e) {
      toast.showError(e);
    }
  };

  const onCard = async () => {
    try {
      const res = await stripe.pay(order._id);
      if (res === 'paid') toast.showSuccess('¡Pago realizado! Te avisaremos cuando esté lista.');
      else toast.show({ message: 'Pago recibido. Se confirmará en unos segundos.' });
    } catch (e) {
      if ((e as { code?: string })?.code === 'Canceled') return;
      toast.showError(e);
    }
  };

  return (
    <Screen scroll>
      {/* Encabezado */}
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: theme.spacing.md }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Icon name="receipt" size={18} color={theme.colors.primary} />
          <AppText variant="title">{order.orderNumber}</AppText>
        </View>
        <Badge label={ORDER_STATUS_LABELS[order.status]} tone={orderTone(order.status)} icon={orderIcon(order.status)} />
      </View>

      {/* Banner "lista para recoger" */}
      {order.status === 'lista' ? (
        <Card variant="gradient" style={{ marginBottom: theme.spacing.md }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.md }}>
            <Icon name="checkCircle" size={26} color={theme.colors.primary} />
            <View style={{ flex: 1 }}>
              <AppText variant="subtitle">¡Lista para recoger!</AppText>
              <AppText variant="caption" muted>
                Pásate por la barbería a retirar tu compra.
              </AppText>
            </View>
          </View>
        </Card>
      ) : null}

      {/* Items */}
      <Card style={{ marginBottom: theme.spacing.md }}>
        {order.items.map((it, i) => (
          <View
            key={i}
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
              paddingVertical: 6,
              borderTopWidth: i === 0 ? 0 : 1,
              borderTopColor: theme.colors.border,
            }}
          >
            <View style={{ flex: 1, paddingRight: theme.spacing.md }}>
              <AppText variant="body">{it.name}</AppText>
              <AppText variant="caption" muted>
                {it.quantity} × {formatCurrency(it.unitPrice)}
              </AppText>
            </View>
            <AppText weight="semibold">{formatCurrency(it.subtotal)}</AppText>
          </View>
        ))}
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginTop: theme.spacing.sm,
            paddingTop: theme.spacing.sm,
            borderTopWidth: 1,
            borderTopColor: theme.colors.border,
          }}
        >
          <AppText variant="subtitle">Total</AppText>
          <AppText variant="title" color={theme.colors.primary}>
            {formatCurrency(order.total)}
          </AppText>
        </View>
      </Card>

      {/* Pago (solo si está pendiente) */}
      {pending ? (
        <>
          <AppText variant="label" muted style={{ marginBottom: theme.spacing.sm }}>
            Elige cómo pagar
          </AppText>
          {stripe.enabled ? (
            <Button
              title={stripe.confirming ? 'Confirmando pago…' : 'Pagar con tarjeta'}
              icon="cash"
              loading={stripe.isProcessing}
              onPress={onCard}
            />
          ) : null}
          <Button
            title="Pagar en efectivo (al recoger)"
            icon="cash"
            variant={stripe.enabled ? 'secondary' : 'primary'}
            loading={payCash.isPending}
            onPress={onCash}
            style={{ marginTop: theme.spacing.sm }}
          />
          <AppText variant="caption" muted style={{ marginTop: theme.spacing.sm }}>
            Con efectivo reservamos tu producto y pagas al recoger. Con tarjeta pagas ahora.
          </AppText>
        </>
      ) : order.status === 'pagada' ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Icon name="pending" size={18} color={theme.colors.primary} />
          <AppText variant="body" muted style={{ flex: 1 }}>
            En preparación. Te avisaremos cuando esté lista para recoger.
          </AppText>
        </View>
      ) : order.status === 'recogida' ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Icon name="doubleCheck" size={18} color={theme.colors.success} />
          <AppText variant="body" muted style={{ flex: 1 }}>
            Compra recogida. ¡Gracias!
          </AppText>
        </View>
      ) : null}

      <View style={{ height: theme.spacing.xxl }} />
    </Screen>
  );
}
