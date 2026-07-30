import React, { useEffect, useMemo, useState } from 'react';
import { Alert, Pressable, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Image } from 'expo-image';
import { AppText, Badge, Card, EmptyState, Icon, IconButton, Pagination, Skeleton, useToast } from '@/components';
import { AdminScreen } from '@/features/admin/AdminScreen';
import { useTheme, useThemedStyles } from '@/theme';
import { useServices } from '@/hooks/useCatalog';
import { useDeleteService } from '@/hooks/useAdmin';
import { SERVICE_CATEGORY_LABELS } from '@/types';
import { formatCurrency, formatDuration } from '@/lib/format';
import { makeAdminCardStyles } from '@/styles/adminCard.styles';

const PAGE_SIZE = 10;

export default function AdminServicesList() {
  const theme = useTheme();
  const styles = useThemedStyles(makeAdminCardStyles);
  const router = useRouter();
  const toast = useToast();
  const { data, isLoading } = useServices();
  const del = useDeleteService();

  const [page, setPage] = useState(1);
  const totalPages = Math.max(1, Math.ceil((data?.length ?? 0) / PAGE_SIZE));
  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [page, totalPages]);
  const pageItems = useMemo(
    () => (data ?? []).slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
    [data, page],
  );

  const openForm = (id?: string) =>
    router.push((id ? `/(admin)/services/form?id=${id}` : '/(admin)/services/form') as never);

  const confirmDelete = (id: string, name: string) => {
    Alert.alert('Eliminar servicio', `¿Seguro que quieres eliminar "${name}"? Dejará de ofrecerse a los clientes.`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar',
        style: 'destructive',
        onPress: async () => {
          try {
            await del.mutateAsync(id);
            toast.showSuccess('Servicio eliminado.');
          } catch (e) {
            toast.showError(e);
          }
        },
      },
    ]);
  };

  return (
    <AdminScreen
      title="Servicios"
      subtitle="Crear y editar"
      onBack={() => router.back()}
      right={<IconButton icon="add" variant="solid" onPress={() => openForm()} />}
    >
      {isLoading ? (
        <Skeleton height={110} radius={theme.radius.lg} />
      ) : !data || data.length === 0 ? (
        <EmptyState icon="scissors" title="Sin servicios" actionLabel="Crear servicio" actionIcon="add" onAction={() => openForm()} />
      ) : (
        <>
        {pageItems.map((s) => (
          <Card key={s._id} style={styles.card}>
            {/* Info */}
            <Pressable style={styles.top} onPress={() => openForm(s._id)}>
              {s.image ? (
                <Image source={{ uri: s.image }} style={styles.thumb} contentFit="cover" />
              ) : (
                <View style={[styles.thumb, styles.thumbPlaceholder]}>
                  <Icon name="scissors" size={24} color={theme.colors.textMuted} />
                </View>
              )}

              <View style={{ flex: 1 }}>
                <AppText variant="subtitle" numberOfLines={1}>
                  {s.name}
                </AppText>
                <AppText variant="caption" muted>
                  {formatDuration(s.duration)}
                </AppText>
                <View style={styles.badges}>
                  <Badge label={SERVICE_CATEGORY_LABELS[s.category]} tone="primary" />
                  {s.isMonthlyFeatured ? <Badge label="Destacado" tone="warning" icon="star" /> : null}
                  {!s.isActive ? <Badge label="Inactivo" tone="neutral" /> : null}
                </View>
              </View>

              <View style={styles.pricePill}>
                <AppText weight="bold" color={theme.colors.primary}>
                  {formatCurrency(s.price)}
                </AppText>
              </View>
            </Pressable>

            <View style={styles.divider} />

            {/* Acciones */}
            <View style={styles.actions}>
              <Pressable style={styles.actionBtn} onPress={() => openForm(s._id)}>
                <Icon name="edit" size={17} color={theme.colors.text} />
                <AppText variant="label">Editar</AppText>
              </Pressable>
              <View style={styles.vSep} />
              <Pressable style={styles.actionBtn} onPress={() => confirmDelete(s._id, s.name)}>
                <Icon name="trash" size={17} color={theme.colors.danger} />
                <AppText variant="label" color={theme.colors.danger}>
                  Eliminar
                </AppText>
              </Pressable>
            </View>
          </Card>
        ))}
        <Pagination page={page} totalPages={totalPages} onChange={setPage} totalItems={data.length} pageSize={PAGE_SIZE} />
        </>
      )}
    </AdminScreen>
  );
}
