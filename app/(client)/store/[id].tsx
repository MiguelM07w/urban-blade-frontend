import React, { useState } from 'react';
import { View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Image } from 'expo-image';
import {
  AppText,
  BackHeader,
  Badge,
  Button,
  EmptyState,
  Icon,
  ImageZoomModal,
  Screen,
  Skeleton,
  useToast,
} from '@/components';
import { useTheme, useThemedStyles } from '@/theme';
import { useProduct } from '@/hooks/useCatalog';
import { useCart } from '@/stores/cart.store';
import { PRODUCT_CATEGORY_LABELS } from '@/types';
import { formatCurrency } from '@/lib/format';
import { makeStoreStyles } from '@/styles/store.styles';

export default function ProductDetailScreen() {
  const theme = useTheme();
  const styles = useThemedStyles(makeStoreStyles);
  const toast = useToast();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: product, isLoading } = useProduct(id);
  const addToCart = useCart((s) => s.add);
  const [zoom, setZoom] = useState(false);

  if (isLoading) {
    return (
      <Screen scroll>
        <BackHeader title="Producto" />
        <Skeleton height={300} radius={theme.radius.xl} />
        <Skeleton height={24} style={{ marginTop: theme.spacing.lg }} />
        <Skeleton height={16} width="60%" style={{ marginTop: theme.spacing.sm }} />
      </Screen>
    );
  }

  if (!product) {
    return (
      <Screen scroll>
        <BackHeader title="Producto" />
        <EmptyState icon="store" title="Producto no encontrado" message="Este producto ya no está disponible." />
      </Screen>
    );
  }

  const inStock = (product.stock ?? 0) > 0;

  return (
    <Screen scroll>
      <BackHeader title="Producto" />
      <View
        style={styles.heroImage}
        onStartShouldSetResponder={() => !!product.image}
        onResponderRelease={() => product.image && setZoom(true)}
      >
        {product.image ? (
          <Image source={{ uri: product.image }} style={styles.image} contentFit="cover" />
        ) : (
          <Icon name="store" size={64} color={theme.colors.textMuted} />
        )}
      </View>

      <View style={styles.detailHeader}>
        <View style={{ flex: 1 }}>
          <AppText variant="title" numberOfLines={2}>
            {product.name}
          </AppText>
          {product.brand ? (
            <AppText variant="body" muted style={{ marginTop: 2 }}>
              {product.brand}
            </AppText>
          ) : null}
        </View>
        <View style={styles.pricePill}>
          <AppText variant="subtitle" color={theme.colors.primary}>
            {formatCurrency(product.price)}
          </AppText>
        </View>
      </View>

      <View style={styles.badgeRow}>
        <Badge label={PRODUCT_CATEGORY_LABELS[product.category]} tone="primary" icon="store" />
        <Badge
          label={inStock ? 'Disponible' : 'Agotado'}
          tone={inStock ? 'success' : 'neutral'}
          icon={inStock ? 'checkCircle' : 'closeCircle'}
        />
      </View>

      {product.description ? (
        <View style={styles.section}>
          <AppText variant="label" muted style={{ marginBottom: theme.spacing.xs }}>
            Descripción
          </AppText>
          <AppText variant="body" style={{ lineHeight: 22 }}>
            {product.description}
          </AppText>
        </View>
      ) : null}

      <Button
        title={(product.stock ?? 0) > 0 ? 'Añadir al carrito' : 'Agotado'}
        icon="add"
        disabled={(product.stock ?? 0) <= 0}
        onPress={() => {
          addToCart({ productId: product._id, name: product.name, price: product.price, image: product.image, stock: product.stock });
          toast.show({ message: `${product.name} añadido al carrito` });
        }}
        style={{ marginTop: theme.spacing.xl }}
      />
      <View style={styles.infoCard}>
        <Icon name="navigate" size={18} color={theme.colors.primary} />
        <AppText variant="caption" muted style={{ flex: 1 }}>
          Compra para recoger en el local (efectivo o tarjeta).
        </AppText>
      </View>

      <ImageZoomModal
        uri={product.image}
        visible={zoom}
        onClose={() => setZoom(false)}
        title={product.name}
      />
      <View style={{ height: theme.spacing.xxl }} />
    </Screen>
  );
}
