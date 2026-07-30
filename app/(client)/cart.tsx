import React from 'react';
import { Pressable, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Image } from 'expo-image';
import { AppText, BackHeader, Button, Card, EmptyState, Icon, Screen, useToast } from '@/components';
import { useTheme } from '@/theme';
import { cartTotal, useCart } from '@/stores/cart.store';
import { useCreateOrder } from '@/hooks/useOrders';
import { formatCurrency } from '@/lib/format';

function Stepper({
  qty,
  max,
  onChange,
}: {
  qty: number;
  max?: number;
  onChange: (n: number) => void;
}) {
  const theme = useTheme();
  const btn = (icon: 'add' | 'remove', delta: number, disabled?: boolean) => (
    <Pressable
      disabled={disabled}
      onPress={() => onChange(qty + delta)}
      style={{
        width: 30,
        height: 30,
        borderRadius: 15,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: theme.colors.surfaceAlt,
        opacity: disabled ? 0.4 : 1,
      }}
    >
      <Icon name={icon} size={15} color={theme.colors.text} />
    </Pressable>
  );
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
      {btn('remove', -1)}
      <AppText weight="semibold" style={{ minWidth: 18, textAlign: 'center' }}>
        {qty}
      </AppText>
      {btn('add', 1, typeof max === 'number' && qty >= max)}
    </View>
  );
}

export default function CartScreen() {
  const theme = useTheme();
  const router = useRouter();
  const toast = useToast();
  const items = useCart((s) => s.items);
  const setQty = useCart((s) => s.setQty);
  const remove = useCart((s) => s.remove);
  const clear = useCart((s) => s.clear);
  const create = useCreateOrder();

  const total = cartTotal(items);

  const onConfirm = async () => {
    if (items.length === 0) return;
    try {
      const order = await create.mutateAsync({
        items: items.map((i) => ({ product: i.productId, quantity: i.quantity })),
      });
      clear();
      router.replace(`/(client)/orders/${order._id}`);
    } catch (e) {
      toast.showError(e);
    }
  };

  if (items.length === 0) {
    return (
      <Screen scroll>
        <BackHeader title="Carrito" />
        <EmptyState
          icon="store"
          title="Tu carrito está vacío"
          message="Añade productos desde la tienda para recogerlos en el local."
          actionLabel="Ir a la tienda"
          actionIcon="store"
          onAction={() => router.replace('/(client)/store')}
        />
      </Screen>
    );
  }

  return (
    <Screen scroll>
      <BackHeader title="Carrito" />
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: theme.spacing.md }}>
        <Icon name="navigate" size={16} color={theme.colors.primary} />
        <AppText variant="caption" muted style={{ flex: 1 }}>
          Compra para recoger en el local (sin envío a domicilio).
        </AppText>
      </View>

      {items.map((i) => (
        <Card key={i.productId} style={{ marginBottom: theme.spacing.md }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.md }}>
            {i.image ? (
              <Image
                source={{ uri: i.image }}
                style={{ width: 56, height: 56, borderRadius: theme.radius.md, backgroundColor: theme.colors.surfaceAlt }}
                contentFit="cover"
              />
            ) : (
              <View
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: theme.radius.md,
                  backgroundColor: theme.colors.surfaceAlt,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Icon name="store" size={22} color={theme.colors.textMuted} />
              </View>
            )}
            <View style={{ flex: 1 }}>
              <AppText weight="semibold" numberOfLines={1}>
                {i.name}
              </AppText>
              <AppText variant="caption" color={theme.colors.primary} weight="semibold">
                {formatCurrency(i.price)}
              </AppText>
              <View style={{ marginTop: 8 }}>
                <Stepper qty={i.quantity} max={i.stock} onChange={(n) => setQty(i.productId, n)} />
              </View>
            </View>
            <View style={{ alignItems: 'flex-end', gap: 8 }}>
              <AppText weight="bold">{formatCurrency(i.price * i.quantity)}</AppText>
              <Pressable onPress={() => remove(i.productId)} hitSlop={8}>
                <Icon name="trash" size={18} color={theme.colors.danger} />
              </Pressable>
            </View>
          </View>
        </Card>
      ))}

      {/* Total */}
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginTop: theme.spacing.sm,
          marginBottom: theme.spacing.lg,
        }}
      >
        <AppText variant="subtitle">Total</AppText>
        <AppText variant="title" color={theme.colors.primary}>
          {formatCurrency(total)}
        </AppText>
      </View>

      <Button
        title="Confirmar compra"
        icon="check"
        loading={create.isPending}
        onPress={onConfirm}
      />
      <Button
        title="Vaciar carrito"
        variant="ghost"
        icon="trash"
        onPress={clear}
        style={{ marginTop: theme.spacing.sm }}
      />
      <View style={{ height: theme.spacing.xxl }} />
    </Screen>
  );
}
