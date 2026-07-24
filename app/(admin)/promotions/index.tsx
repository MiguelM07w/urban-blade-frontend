import React from 'react';
import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { AppText, Badge, Button, Card, EmptyState, IconButton, Skeleton, useToast } from '@/components';
import { AdminScreen } from '@/features/admin/AdminScreen';
import { useTheme } from '@/theme';
import { usePromotions } from '@/hooks/useCatalog';
import { useNotifyPromotion } from '@/hooks/useAdmin';
import { PROMOTION_TYPE_LABELS } from '@/types';
import { formatShortDate } from '@/lib/format';

export default function AdminPromotionsList() {
  const theme = useTheme();
  const router = useRouter();
  const toast = useToast();
  const { data, isLoading } = usePromotions();
  const notify = useNotifyPromotion();

  const onNotify = async (id: string) => {
    try {
      await notify.mutateAsync({ promotionId: id });
      toast.showSuccess('Promoción notificada a los clientes.');
    } catch (e) {
      toast.showError(e);
    }
  };

  return (
    <AdminScreen
      title="Promociones"
      subtitle="Crear y notificar"
      onBack={() => router.back()}
      right={<IconButton icon="add" variant="solid" onPress={() => router.push('/(admin)/promotions/form' as never)} />}
    >
      {isLoading ? (
        <Skeleton height={90} />
      ) : !data || data.length === 0 ? (
        <EmptyState icon="gift" title="Sin promociones" actionLabel="Crear promoción" actionIcon="add" onAction={() => router.push('/(admin)/promotions/form' as never)} />
      ) : (
        data.map((p) => (
          <Card key={p._id} style={{ marginBottom: theme.spacing.md }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <View style={{ flex: 1, paddingRight: theme.spacing.md }}>
                <AppText variant="subtitle">{p.title}</AppText>
                <Badge label={PROMOTION_TYPE_LABELS[p.type]} tone="primary" style={{ marginTop: 4 }} />
              </View>
            </View>
            {p.description ? (
              <AppText variant="caption" muted style={{ marginTop: 6 }}>
                {p.description}
              </AppText>
            ) : null}
            <AppText variant="caption" muted style={{ marginTop: 6 }}>
              {formatShortDate(p.startDate)} → {formatShortDate(p.endDate)}
            </AppText>
            <Button title="Notificar a clientes" icon="bell" size="sm" variant="secondary" onPress={() => onNotify(p._id)} style={{ marginTop: theme.spacing.md }} />
          </Card>
        ))
      )}
    </AdminScreen>
  );
}
