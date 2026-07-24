import React, { useState } from 'react';
import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { AppText, Button, Chip, ChipGroup, DateField, Input, useToast } from '@/components';
import { AdminScreen } from '@/features/admin/AdminScreen';
import { useTheme } from '@/theme';
import { useCreatePromotion } from '@/hooks/useAdmin';
import { useServices } from '@/hooks/useCatalog';
import { toApiDate } from '@/lib/format';
import {
  PROMOTION_AUDIENCE_LABELS,
  PROMOTION_AUDIENCE_OPTIONS,
  PROMOTION_SCOPE_LABELS,
  PROMOTION_SCOPE_OPTIONS,
  PROMOTION_TYPE_LABELS,
  PROMOTION_TYPE_OPTIONS,
  SERVICE_CATEGORY_LABELS,
  type PromotionScope,
  type PromotionTargetAudience,
  type PromotionType,
  type ServiceCategory,
} from '@/types';

const CATEGORIES = Object.keys(SERVICE_CATEGORY_LABELS) as ServiceCategory[];

// Valida formato de fecha simple YYYY-MM-DD.
const isDate = (v: string) => /^\d{4}-\d{2}-\d{2}$/.test(v.trim());
const TODAY = toApiDate(new Date());

export default function AdminPromotionForm() {
  const theme = useTheme();
  const toast = useToast();
  const router = useRouter();
  const create = useCreatePromotion();
  const services = useServices();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [type, setType] = useState<PromotionType | undefined>();
  const [discountValue, setDiscountValue] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [audience, setAudience] = useState<PromotionTargetAudience | undefined>();
  const [scope, setScope] = useState<PromotionScope | undefined>();
  const [category, setCategory] = useState<ServiceCategory | undefined>();
  const [serviceIds, setServiceIds] = useState<string[]>([]);

  const toggleService = (id: string) =>
    setServiceIds((prev) => (prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]));

  const onSubmit = async () => {
    if (!title.trim()) return toast.show({ message: 'Ingresa el título.' });
    if (!type) return toast.show({ message: 'Elige el tipo.' });
    if (!isDate(startDate) || !isDate(endDate)) return toast.show({ message: 'Fechas en formato AAAA-MM-DD.' });
    const dv = discountValue.trim() ? Number(discountValue) : undefined;
    if (discountValue.trim() && Number.isNaN(dv)) return toast.show({ message: 'Descuento inválido.' });
    if (type === 'descuento' && (dv === undefined || dv <= 0 || dv > 100))
      return toast.show({ message: 'Para "descuento", el valor es un porcentaje de 1 a 100.' });
    if (scope === 'categoria' && !category)
      return toast.show({ message: 'Elige la categoría a la que aplica.' });
    if (scope === 'servicios' && serviceIds.length === 0)
      return toast.show({ message: 'Elige al menos un servicio.' });

    try {
      await create.mutateAsync({
        title: title.trim(),
        description: description.trim() || undefined,
        type,
        discountValue: dv,
        startDate: startDate.trim(),
        endDate: endDate.trim(),
        targetAudience: audience,
        scope,
        ...(scope === 'categoria' && category ? { category } : {}),
        ...(scope === 'servicios' ? { services: serviceIds } : {}),
      });
      toast.showSuccess('Promoción creada.');
      router.back();
    } catch (e) {
      toast.showError(e);
    }
  };

  return (
    <AdminScreen title="Nueva promoción" onBack={() => router.back()}>
      <Input label="Título" value={title} onChangeText={setTitle} autoCapitalize="sentences" />
      <Input label="Descripción" value={description} onChangeText={setDescription} placeholder="Opcional" multiline style={{ height: 70, textAlignVertical: 'top' }} />

      <AppText variant="label" muted style={{ marginBottom: theme.spacing.sm }}>
        Tipo
      </AppText>
      <ChipGroup>
        {PROMOTION_TYPE_OPTIONS.map((t) => (
          <Chip key={t} label={PROMOTION_TYPE_LABELS[t]} selected={type === t} onPress={() => setType(t)} />
        ))}
      </ChipGroup>

      <Input label="Valor de descuento" value={discountValue} onChangeText={setDiscountValue} keyboardType="decimal-pad" placeholder="Opcional" style={{ marginTop: theme.spacing.md }} />
      <DateField label="Inicio" value={startDate} onChange={setStartDate} minDate={TODAY} placeholder="Fecha de inicio" />
      <DateField label="Fin" value={endDate} onChange={setEndDate} minDate={startDate || TODAY} placeholder="Fecha de fin" />

      <AppText variant="label" muted style={{ marginBottom: 4 }}>
        Audiencia
      </AppText>
      <AppText variant="caption" muted style={{ marginBottom: theme.spacing.sm }}>
        A quién se le NOTIFICA la promo.
      </AppText>
      <ChipGroup>
        {PROMOTION_AUDIENCE_OPTIONS.map((a) => (
          <Chip key={a} label={PROMOTION_AUDIENCE_LABELS[a]} selected={audience === a} onPress={() => setAudience(a)} />
        ))}
      </ChipGroup>

      <AppText variant="label" muted style={{ marginTop: theme.spacing.lg, marginBottom: 4 }}>
        Aplica a (descuento en el precio)
      </AppText>
      <AppText variant="caption" muted style={{ marginBottom: theme.spacing.sm }}>
        A QUÉ servicios se les descuenta el precio.
      </AppText>
      <ChipGroup>
        {PROMOTION_SCOPE_OPTIONS.map((s) => (
          <Chip
            key={s}
            label={PROMOTION_SCOPE_LABELS[s]}
            selected={scope === s}
            onPress={() => setScope(s)}
          />
        ))}
      </ChipGroup>

      {scope === 'categoria' ? (
        <>
          <AppText variant="label" muted style={{ marginTop: theme.spacing.md, marginBottom: theme.spacing.sm }}>
            Categoría
          </AppText>
          <ChipGroup>
            {CATEGORIES.map((c) => (
              <Chip key={c} label={SERVICE_CATEGORY_LABELS[c]} selected={category === c} onPress={() => setCategory(c)} />
            ))}
          </ChipGroup>
        </>
      ) : null}

      {scope === 'servicios' ? (
        <>
          <AppText variant="label" muted style={{ marginTop: theme.spacing.md, marginBottom: theme.spacing.sm }}>
            Servicios ({serviceIds.length} elegidos)
          </AppText>
          {services.isLoading ? (
            <AppText variant="caption" muted>
              Cargando servicios…
            </AppText>
          ) : (services.data?.length ?? 0) === 0 ? (
            <AppText variant="caption" muted>
              No hay servicios. Crea uno primero.
            </AppText>
          ) : (
            <ChipGroup>
              {(services.data ?? []).map((s) => (
                <Chip key={s._id} label={s.name} selected={serviceIds.includes(s._id)} onPress={() => toggleService(s._id)} />
              ))}
            </ChipGroup>
          )}
        </>
      ) : null}

      <Button title="Crear promoción" icon="check" loading={create.isPending} onPress={onSubmit} style={{ marginTop: theme.spacing.lg }} />
      <View style={{ height: theme.spacing.xxl }} />
    </AdminScreen>
  );
}
