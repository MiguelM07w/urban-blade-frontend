import React from 'react';
import { View } from 'react-native';
import { Image } from 'expo-image';
import { AppText, Badge, Card, EmptyState, errorMessage, Icon, Screen, SkeletonList } from '@/components';
import { useTheme } from '@/theme';
import { useCurrentUserId, useFavorites } from '@/hooks/useProfile';
import { asArray } from '@/lib/collection';
import type { Hairstyle } from '@/types';

export default function FavoritesScreen() {
  const theme = useTheme();
  const userId = useCurrentUserId();
  const { data, isLoading, isError, error, refetch } = useFavorites(userId);

  // El endpoint puede devolver un arreglo directo o un objeto envolvente; y las entradas
  // pueden venir como ids (string) si no están pobladas. Nos quedamos con estilos completos.
  const items = asArray<Hairstyle>(data).filter(
    (h): h is Hairstyle => !!h && typeof h === 'object' && !!(h as Hairstyle).name,
  );

  if (isLoading) {
    return (
      <Screen>
        <SkeletonList count={3} />
      </Screen>
    );
  }
  if (isError) {
    return (
      <Screen>
        <EmptyState icon="warning" title="No pudimos cargar tus favoritos" message={errorMessage(error)} actionLabel="Reintentar" actionIcon="refresh" onAction={() => refetch()} />
      </Screen>
    );
  }
  if (items.length === 0) {
    return (
      <Screen>
        <EmptyState icon="heart" title="Sin favoritos aún" message="Guarda estilos desde el recomendador de IA." />
      </Screen>
    );
  }

  return (
    <Screen scroll>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: theme.spacing.lg }}>
        <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: theme.colors.primarySoft, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="heart" size={20} color={theme.colors.primary} />
        </View>
        <View>
          <AppText variant="subtitle">Tus estilos guardados</AppText>
          <AppText variant="caption" muted>
            {items.length} estilo{items.length !== 1 ? 's' : ''}
          </AppText>
        </View>
      </View>

      {items.map((style) => (
        <Card key={style._id} style={{ marginBottom: theme.spacing.md }}>
          <View style={{ flexDirection: 'row', gap: theme.spacing.md, alignItems: 'center' }}>
            {style.images?.[0] ? (
              <Image
                source={{ uri: style.images[0] }}
                style={{ width: 80, height: 80, borderRadius: theme.radius.md, backgroundColor: theme.colors.surfaceAlt }}
                contentFit="cover"
              />
            ) : (
              <View style={{ width: 80, height: 80, borderRadius: theme.radius.md, backgroundColor: theme.colors.surfaceAlt, alignItems: 'center', justifyContent: 'center' }}>
                <Icon name="cutTrend" size={26} color={theme.colors.textMuted} />
              </View>
            )}
            <View style={{ flex: 1 }}>
              <AppText variant="subtitle" numberOfLines={1}>
                {style.name}
              </AppText>
              {style.isTrending ? <Badge label="Tendencia" tone="primary" icon="cutTrend" style={{ marginTop: 4, alignSelf: 'flex-start' }} /> : null}
              {style.description ? (
                <AppText variant="caption" muted numberOfLines={2} style={{ marginTop: 4 }}>
                  {style.description}
                </AppText>
              ) : null}
            </View>
            <Icon name="heart" size={18} color={theme.colors.primary} />
          </View>
        </Card>
      ))}
      <View style={{ height: theme.spacing.xl }} />
    </Screen>
  );
}
