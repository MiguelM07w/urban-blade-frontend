import React, { useMemo, useState } from 'react';
import { Modal, Pressable, ScrollView, View } from 'react-native';
import { AppText, Button, Icon, Input, useToast } from '@/components';
import { useTheme, useThemedStyles } from '@/theme';
import { useProducts } from '@/hooks/useCatalog';
import { useCounterSale } from '@/hooks/useOrders';
import { formatCurrency } from '@/lib/format';
import { makeAppointmentsStyles } from '@/styles/appointments.styles';

function QtyStepper({ q, max, onChange }: { q: number; max: number; onChange: (n: number) => void }) {
  const theme = useTheme();
  const btn = (icon: 'add' | 'close', delta: number, disabled?: boolean) => (
    <Pressable
      disabled={disabled}
      onPress={() => onChange(q + delta)}
      style={{
        width: 28,
        height: 28,
        borderRadius: 14,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: theme.colors.surfaceAlt,
        opacity: disabled ? 0.4 : 1,
      }}
    >
      <Icon name={icon} size={14} color={theme.colors.text} />
    </Pressable>
  );
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
      {btn('close', -1, q <= 0)}
      <AppText weight="semibold" style={{ minWidth: 16, textAlign: 'center' }}>
        {q}
      </AppText>
      {btn('add', 1, q >= max)}
    </View>
  );
}

/** Venta en mostrador (staff): selecciona productos + cantidades → POST /orders/counter-sale. */
export function CounterSaleModal({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const theme = useTheme();
  const styles = useThemedStyles(makeAppointmentsStyles);
  const toast = useToast();
  const { data: products } = useProducts();
  const sale = useCounterSale();
  const [qty, setQty] = useState<Record<string, number>>({});
  const [guestName, setGuestName] = useState('');

  const chosen = useMemo(
    () => (products ?? []).filter((p) => (qty[p._id] ?? 0) > 0),
    [products, qty],
  );
  const total = chosen.reduce((n, p) => n + p.price * (qty[p._id] ?? 0), 0);

  const setQ = (id: string, n: number, max: number) =>
    setQty((s) => ({ ...s, [id]: Math.max(0, Math.min(n, max)) }));

  const onRegister = async () => {
    if (chosen.length === 0) return;
    try {
      await sale.mutateAsync({
        items: chosen.map((p) => ({ product: p._id, quantity: qty[p._id] })),
        ...(guestName.trim() ? { guestName: guestName.trim() } : {}),
      });
      toast.showSuccess('Venta registrada. Stock descontado.');
      setQty({});
      setGuestName('');
      onClose();
    } catch (e) {
      toast.showError(e);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.modalBackdrop} onPress={onClose}>
        <Pressable style={[styles.modalSheet, { maxHeight: '86%' }]} onPress={(e) => e.stopPropagation()}>
          <AppText variant="subtitle" style={{ marginBottom: theme.spacing.sm }}>
            Venta en mostrador
          </AppText>
          <AppText variant="caption" muted style={{ marginBottom: theme.spacing.md }}>
            Descuenta stock y queda pagada al instante.
          </AppText>

          <ScrollView style={{ maxHeight: 320 }} showsVerticalScrollIndicator={false}>
            {(products ?? []).map((p) => {
              const q = qty[p._id] ?? 0;
              const stock = p.stock ?? 0;
              return (
                <View
                  key={p._id}
                  style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.md, paddingVertical: 8 }}
                >
                  <View style={{ flex: 1 }}>
                    <AppText weight="semibold" numberOfLines={1}>
                      {p.name}
                    </AppText>
                    <AppText variant="caption" muted>
                      {formatCurrency(p.price)} · stock {stock}
                    </AppText>
                  </View>
                  <QtyStepper q={q} max={stock} onChange={(n) => setQ(p._id, n, stock)} />
                </View>
              );
            })}
          </ScrollView>

          <Input
            label="Cliente sin cuenta (opcional)"
            placeholder="Nombre del invitado"
            value={guestName}
            onChangeText={setGuestName}
            autoCapitalize="words"
            style={{ marginTop: theme.spacing.sm }}
          />

          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: theme.spacing.sm }}>
            <AppText variant="subtitle">Total</AppText>
            <AppText variant="title" color={theme.colors.primary}>
              {formatCurrency(total)}
            </AppText>
          </View>
          <Button
            title="Registrar venta"
            icon="check"
            loading={sale.isPending}
            disabled={chosen.length === 0}
            onPress={onRegister}
          />
          <Button title="Cerrar" variant="ghost" onPress={onClose} style={{ marginTop: theme.spacing.sm }} />
        </Pressable>
      </Pressable>
    </Modal>
  );
}
