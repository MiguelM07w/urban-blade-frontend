import React, { useEffect, useMemo, useState } from 'react';
import { Alert, Pressable, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Image } from 'expo-image';
import { AppText, Badge, Card, EmptyState, Icon, IconButton, Pagination, Skeleton, useToast } from '@/components';
import { AdminScreen } from '@/features/admin/AdminScreen';
import { useTheme, useThemedStyles } from '@/theme';
import { useProducts } from '@/hooks/useCatalog';
import { useDeleteProduct } from '@/hooks/useAdmin';
import { PRODUCT_CATEGORY_LABELS } from '@/types';
import { formatCurrency } from '@/lib/format';
import { makeAdminCardStyles } from '@/styles/adminCard.styles';

const PAGE_SIZE = 10;

export default function AdminProductsList() {
  const theme = useTheme();
  const styles = useThemedStyles(makeAdminCardStyles);
  const router = useRouter();
  const toast = useToast();
  const { data, isLoading } = useProducts();
  const del = useDeleteProduct();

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
    router.push((id ? `/(admin)/products/form?id=${id}` : '/(admin)/products/form') as never);

  const confirmDelete = (id: string, name: string) => {
    Alert.alert('Eliminar producto', `¿Seguro que quieres eliminar "${name}"? Dejará de mostrarse en la tienda.`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar',
        style: 'destructive',
        onPress: async () => {
          try {
            await del.mutateAsync(id);
            toast.showSuccess('Producto eliminado.');
          } catch (e) {
            toast.showError(e);
          }
        },
      },
    ]);
  };

  return (
    <AdminScreen
      title="Productos"
      subtitle="Inventario"
      onBack={() => router.back()}
      right={<IconButton icon="add" variant="solid" onPress={() => openForm()} />}
    >
      {isLoading ? (
        <Skeleton height={110} radius={theme.radius.lg} />
      ) : !data || data.length === 0 ? (
        <EmptyState icon="store" title="Sin productos" actionLabel="Crear producto" actionIcon="add" onAction={() => openForm()} />
      ) : (
        <>
        {pageItems.map((p) => {
          const inStock = (p.stock ?? 0) > 0;
          return (
            <Card key={p._id} style={styles.card}>
              {/* Info */}
              <Pressable style={styles.top} onPress={() => openForm(p._id)}>
                {p.image ? (
                  <Image source={{ uri: p.image }} style={styles.thumb} contentFit="cover" />
                ) : (
                  <View style={[styles.thumb, styles.thumbPlaceholder]}>
                    <Icon name="store" size={24} color={theme.colors.textMuted} />
                  </View>
                )}

                <View style={{ flex: 1 }}>
                  <AppText variant="subtitle" numberOfLines={1}>
                    {p.name}
                  </AppText>
                  {p.brand ? (
                    <AppText variant="caption" muted numberOfLines={1}>
                      {p.brand}
                    </AppText>
                  ) : null}
                  <View style={styles.badges}>
                    <Badge label={PRODUCT_CATEGORY_LABELS[p.category]} tone="primary" />
                    {typeof p.stock === 'number' ? (
                      <Badge
                        label={inStock ? `Stock: ${p.stock}` : 'Agotado'}
                        tone={inStock ? 'neutral' : 'danger'}
                      />
                    ) : null}
                  </View>
                </View>

                <View style={styles.pricePill}>
                  <AppText weight="bold" color={theme.colors.primary}>
                    {formatCurrency(p.price)}
                  </AppText>
                </View>
              </Pressable>

              <View style={styles.divider} />

              {/* Acciones */}
              <View style={styles.actions}>
                <Pressable style={styles.actionBtn} onPress={() => openForm(p._id)}>
                  <Icon name="edit" size={17} color={theme.colors.text} />
                  <AppText variant="label">Editar</AppText>
                </Pressable>
                <View style={styles.vSep} />
                <Pressable style={styles.actionBtn} onPress={() => confirmDelete(p._id, p.name)}>
                  <Icon name="trash" size={17} color={theme.colors.danger} />
                  <AppText variant="label" color={theme.colors.danger}>
                    Eliminar
                  </AppText>
                </Pressable>
              </View>
            </Card>
          );
        })}
        <Pagination page={page} totalPages={totalPages} onChange={setPage} totalItems={data.length} pageSize={PAGE_SIZE} />
        </>
      )}
    </AdminScreen>
  );
}
