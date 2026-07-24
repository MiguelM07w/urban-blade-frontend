import React, { useState } from 'react';
import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { AppText, Button, Chip, ChipGroup, DateField, Icon, Input, useToast } from '@/components';
import { AdminScreen } from '@/features/admin/AdminScreen';
import { useTheme } from '@/theme';
import { useCreateCoupon } from '@/hooks/useAdmin';
import { formatCurrency, formatShortDate, toApiDate } from '@/lib/format';
import { COUPON_DISCOUNT_LABELS, COUPON_DISCOUNT_OPTIONS, type CouponDiscountType } from '@/types';

const isDate = (v: string) => /^\d{4}-\d{2}-\d{2}$/.test(v.trim());
const TODAY = toApiDate(new Date());

export default function AdminCouponForm() {
  const theme = useTheme();
  const toast = useToast();
  const router = useRouter();
  const create = useCreateCoupon();

  const [code, setCode] = useState('');
  const [description, setDescription] = useState('');
  const [discountType, setDiscountType] = useState<CouponDiscountType | undefined>();
  const [discountValue, setDiscountValue] = useState('');
  const [minVisits, setMinVisits] = useState('');
  const [maxUses, setMaxUses] = useState('');
  const [expiresAt, setExpiresAt] = useState('');

  const isFree = discountType === 'servicio_gratis';
  const dvNum = Number(discountValue) || 0;
  const previewValue = isFree
    ? 'Gratis'
    : discountType === 'porcentaje'
      ? `−${discountValue || '0'}%`
      : discountType === 'monto_fijo'
        ? `−${formatCurrency(dvNum)}`
        : '—';

  const onSubmit = async () => {
    if (!code.trim()) return toast.show({ message: 'Ingresa el código.' });
    if (!discountType) return toast.show({ message: 'Elige el tipo de descuento.' });
    if (!isFree) {
      if (Number.isNaN(dvNum) || dvNum <= 0) return toast.show({ message: 'Ingresa un valor de descuento válido.' });
      if (discountType === 'porcentaje' && dvNum > 100) return toast.show({ message: 'El porcentaje no puede superar 100.' });
    }
    if (!isDate(expiresAt)) return toast.show({ message: 'Elige la fecha de vencimiento.' });

    try {
      await create.mutateAsync({
        code: code.trim().toUpperCase(),
        description: description.trim() || undefined,
        discountType,
        discountValue: isFree ? 0 : dvNum,
        minVisitsRequired: minVisits.trim() ? Number(minVisits) : undefined,
        maxUses: maxUses.trim() ? Number(maxUses) : undefined,
        expiresAt: expiresAt.trim(),
      });
      toast.showSuccess('Cupón creado.');
      router.back();
    } catch (e) {
      toast.showError(e);
    }
  };

  return (
    <AdminScreen title="Nuevo cupón" onBack={() => router.back()}>
      {/* Vista previa tipo talón */}
      <View
        style={{
          flexDirection: 'row',
          borderRadius: theme.radius.lg,
          borderWidth: 1,
          borderColor: theme.colors.primary,
          backgroundColor: theme.colors.primarySoft,
          overflow: 'hidden',
          marginBottom: theme.spacing.lg,
        }}
      >
        <View
          style={{
            width: 110,
            alignItems: 'center',
            justifyContent: 'center',
            paddingVertical: theme.spacing.lg,
            borderRightWidth: 1.5,
            borderRightColor: theme.colors.primary,
            borderStyle: 'dashed',
          }}
        >
          <Icon name="cash" size={20} color={theme.colors.primary} />
          <AppText weight="heavy" color={theme.colors.primary} style={{ fontSize: 20, marginTop: 4 }} numberOfLines={1}>
            {previewValue}
          </AppText>
        </View>
        <View style={{ flex: 1, padding: theme.spacing.md, justifyContent: 'center' }}>
          <AppText variant="subtitle" color={theme.colors.primary}>
            {code.trim() ? code.trim().toUpperCase() : 'TU CÓDIGO'}
          </AppText>
          {description.trim() ? (
            <AppText variant="caption" muted style={{ marginTop: 2 }} numberOfLines={2}>
              {description.trim()}
            </AppText>
          ) : null}
          <AppText variant="caption" muted style={{ marginTop: 4 }}>
            {expiresAt ? `Vence ${formatShortDate(expiresAt)}` : 'Elige el vencimiento'}
          </AppText>
        </View>
      </View>

      <Input label="Código" value={code} onChangeText={setCode} autoCapitalize="characters" placeholder="VERANO25" />
      <Input label="Descripción" value={description} onChangeText={setDescription} placeholder="Opcional" />

      <AppText variant="label" muted style={{ marginBottom: theme.spacing.sm }}>
        Tipo de descuento
      </AppText>
      <ChipGroup>
        {COUPON_DISCOUNT_OPTIONS.map((d) => (
          <Chip key={d} label={COUPON_DISCOUNT_LABELS[d]} selected={discountType === d} onPress={() => setDiscountType(d)} />
        ))}
      </ChipGroup>

      {/* Valor: oculto para "servicio gratis" */}
      {discountType && !isFree ? (
        <Input
          label={discountType === 'porcentaje' ? 'Valor del descuento (%)' : 'Valor del descuento ($)'}
          value={discountValue}
          onChangeText={setDiscountValue}
          keyboardType="decimal-pad"
          placeholder={discountType === 'porcentaje' ? '25' : '10.00'}
          style={{ marginTop: theme.spacing.md }}
        />
      ) : (
        <View style={{ marginTop: theme.spacing.md }} />
      )}

      <View style={{ flexDirection: 'row', gap: theme.spacing.md }}>
        <View style={{ flex: 1 }}>
          <Input label="Visitas mínimas" value={minVisits} onChangeText={setMinVisits} keyboardType="number-pad" placeholder="Opcional" />
        </View>
        <View style={{ flex: 1 }}>
          <Input label="Usos máximos" value={maxUses} onChangeText={setMaxUses} keyboardType="number-pad" placeholder="Opcional" />
        </View>
      </View>

      <DateField label="Vence" value={expiresAt} onChange={setExpiresAt} minDate={TODAY} placeholder="Elige la fecha de vencimiento" />

      <Button title="Crear cupón" icon="check" loading={create.isPending} onPress={onSubmit} style={{ marginTop: theme.spacing.lg }} />
      <View style={{ height: theme.spacing.xxl }} />
    </AdminScreen>
  );
}
