import React, { useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';
import { Image } from 'expo-image';
import { AppText, EmptyState, IconButton, ImageZoomModal, Screen, Skeleton } from '@/components';
import { useTheme, useThemedStyles } from '@/theme';
import { useGallery } from '@/hooks/useGallery';
import type { GalleryQuery } from '@/types';
import { makeGalleryStyles } from '@/styles/gallery.styles';

const LIMIT = 10;

export default function GalleryScreen() {
  const theme = useTheme();
  const styles = useThemedStyles(makeGalleryStyles);
  const [page, setPage] = useState(1);
  const [zoom, setZoom] = useState<{ uri: string; title: string } | null>(null);

  // Solo trabajos reales del portafolio de los barberos — la galería de cortes del
  // catálogo (filtros por tipo de rostro/cabello) dependía del módulo de IA, ya retirado.
  const query = useMemo<GalleryQuery>(() => ({ type: 'barber_work', page, limit: LIMIT }), [page]);

  const gallery = useGallery(query);
  const items = gallery.data?.items ?? [];
  const total = gallery.data?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / LIMIT));

  return (
    <Screen scroll>
      <AppText variant="title">Galería de trabajos</AppText>
      <AppText variant="caption" muted style={{ marginTop: 4, marginBottom: theme.spacing.lg }}>
        Trabajos reales de nuestros barberos.
      </AppText>

      {gallery.isLoading ? (
        <View style={styles.grid}>
          {[0, 1, 2, 3].map((i) => (
            <View key={i} style={styles.cell}>
              <Skeleton height={160} radius={theme.radius.md} />
            </View>
          ))}
        </View>
      ) : items.length === 0 ? (
        <EmptyState icon="images" title="Sin resultados" message="Aún no hay trabajos publicados." />
      ) : (
        <>
          <View style={styles.grid}>
            {items.map((item, i) => (
              <View key={`${item.imageUrl}-${i}`} style={styles.cell}>
                <Pressable
                  style={styles.imageWrap}
                  onPress={() => setZoom({ uri: item.imageUrl, title: item.title })}
                >
                  <Image source={{ uri: item.imageUrl }} style={styles.image} contentFit="cover" />
                </Pressable>
                <AppText weight="semibold" numberOfLines={1} style={styles.caption}>
                  {item.title}
                </AppText>
              </View>
            ))}
          </View>

          {totalPages > 1 ? (
            <View style={styles.pager}>
              <IconButton
                icon="chevronBack"
                variant="soft"
                size={44}
                disabled={page <= 1}
                onPress={() => setPage((p) => Math.max(1, p - 1))}
              />
              <AppText variant="caption" muted>
                Página {page} de {totalPages}
              </AppText>
              <IconButton
                icon="chevronRight"
                variant="soft"
                size={44}
                disabled={page >= totalPages}
                onPress={() => setPage((p) => Math.min(totalPages, p + 1))}
              />
            </View>
          ) : (
            <View style={{ height: theme.spacing.xxl }} />
          )}
        </>
      )}

      <ImageZoomModal
        uri={zoom?.uri}
        visible={!!zoom}
        onClose={() => setZoom(null)}
        title={zoom?.title}
      />
    </Screen>
  );
}
