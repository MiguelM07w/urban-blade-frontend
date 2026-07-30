import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { AppText, BackHeader, EmptyState, Icon, Screen, Select, type SelectOption, Skeleton, useToast } from '@/components';
import { useTheme, useThemedStyles } from '@/theme';
import { useProducts } from '@/hooks/useCatalog';
import { cartCount, useCart } from '@/stores/cart.store';
import { PRODUCT_CATEGORY_LABELS, PRODUCT_CATEGORY_OPTIONS, type ProductCategory } from '@/types';
import { formatCurrency } from '@/lib/format';
import { makeStoreStyles } from '@/styles/store.styles';

type Filter = 'todos' | ProductCategory;

const CAT_OPTIONS: SelectOption[] = [
  { label: 'Todas las categorías', value: 'todos', icon: 'store' },
  ...PRODUCT_CATEGORY_OPTIONS.map((c) => ({ label: PRODUCT_CATEGORY_LABELS[c], value: c })),
];

export default function StoreScreen() {
  const theme = useTheme();
  const styles = useThemedStyles(makeStoreStyles);
  const router = useRouter();
  const toast = useToast();
  const { data, isLoading } = useProducts();
  const cartItems = useCart((s) => s.items);
  const addToCart = useCart((s) => s.add);
  const count = cartCount(cartItems);

  const [filter, setFilter] = useState<Filter>('todos');

  const products = useMemo(
    () => (data ?? []).filter((p) => filter === 'todos' || p.category === filter),
    [data, filter],
  );

  return (
    <Screen scroll>
      <BackHeader title="Tienda" />

      {/* Encabezado */}
      <View style={styles.heroRow}>
        <View style={styles.heroIcon}>
          <Icon name="store" size={26} color={theme.colors.primary} />
        </View>
        <View style={{ flex: 1 }}>
          <AppText variant="title">Nuestra tienda</AppText>
          <AppText variant="caption" muted>
            Productos que usamos y recomendamos.
          </AppText>
        </View>
        <Pressable style={styles.cartBtn} onPress={() => router.push('/(client)/cart')}>
          <Icon name="cart" size={22} color={theme.colors.primary} />
          {count > 0 ? (
            <View style={styles.cartBadge}>
              <AppText variant="caption" color={theme.colors.onPrimary} weight="bold">
                {count > 9 ? '9+' : count}
              </AppText>
            </View>
          ) : null}
        </Pressable>
      </View>

      {/* Filtro por categoría (desplegable, consistente con el resto de la app) */}
      <Select
        label="Categoría"
        leftIcon="filter"
        value={filter}
        options={CAT_OPTIONS}
        onChange={(v) => setFilter(v as Filter)}
      />

      <View style={{ height: theme.spacing.sm }} />

      {isLoading ? (
        <View style={styles.grid}>
          {[0, 1, 2, 3].map((i) => (
            <View key={i} style={{ width: '48%', marginBottom: theme.spacing.md }}>
              <Skeleton height={190} radius={theme.radius.lg} />
            </View>
          ))}
        </View>
      ) : products.length === 0 ? (
        <EmptyState
          icon="store"
          title="Sin productos"
          message={
            filter === 'todos'
              ? 'Aún no hay productos en la tienda.'
              : 'No hay productos en esta categoría.'
          }
        />
      ) : (
        <View style={styles.grid}>
          {products.map((p) => {
            const inStock = (p.stock ?? 0) > 0;
            return (
              <Pressable
                key={p._id}
                style={styles.cell}
                onPress={() => router.push(`/(client)/store/${p._id}`)}
              >
                {/* Fondo con degradado de marca (en vez de un gris plano) — se nota
                    sobre todo en cardBody, ya que imageWrap es opaco encima. */}
                <LinearGradient colors={theme.gradients.hero} style={StyleSheet.absoluteFill} pointerEvents="none" />
                <View style={styles.imageWrap}>
                  {p.image ? (
                    <Image source={{ uri: p.image }} style={styles.image} contentFit="cover" />
                  ) : (
                    <Icon name="store" size={34} color={theme.colors.textMuted} />
                  )}
                  <LinearGradient
                    pointerEvents="none"
                    colors={['transparent', 'rgba(0,0,0,0.55)']}
                    style={styles.imgOverlay}
                  />
                  <View style={styles.catFloat}>
                    <AppText variant="caption" color="#fff">
                      {PRODUCT_CATEGORY_LABELS[p.category]}
                    </AppText>
                  </View>
                  <View
                    style={[
                      styles.stockDot,
                      { backgroundColor: inStock ? theme.colors.success : theme.colors.textMuted },
                    ]}
                  />
                </View>

                <View style={styles.cardBody}>
                  <LinearGradient colors={theme.gradients.sheen} style={styles.cardBodySheen} pointerEvents="none" />
                  {p.brand ? (
                    <AppText variant="caption" muted numberOfLines={1} style={styles.brandText}>
                      {p.brand}
                    </AppText>
                  ) : null}
                  <AppText weight="semibold" numberOfLines={1}>
                    {p.name}
                  </AppText>
                  <View style={styles.priceRow}>
                    <AppText weight="bold" color={theme.colors.primary}>
                      {formatCurrency(p.price)}
                    </AppText>
                    <Pressable
                      disabled={!inStock}
                      style={[styles.goCircle, !inStock && { backgroundColor: theme.colors.surfaceAlt }]}
                      onPress={() => {
                        addToCart({ productId: p._id, name: p.name, price: p.price, image: p.image, stock: p.stock });
                        toast.show({ message: `${p.name} añadido al carrito` });
                      }}
                    >
                      <Icon
                        name="add"
                        size={18}
                        color={inStock ? theme.colors.primary : theme.colors.textMuted}
                      />
                    </Pressable>
                  </View>
                </View>
              </Pressable>
            );
          })}
        </View>
      )}

      <View style={{ height: theme.spacing.xxl }} />
    </Screen>
  );
}
