import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Image } from 'expo-image';
import {
  AppText,
  Button,
  Chip,
  EmptyState,
  Icon,
  ImageZoomModal,
  Screen,
  SegmentedTabs,
  Skeleton,
  type Segment,
} from '@/components';
import { useTheme, useThemedStyles } from '@/theme';
import { useGallery } from '@/hooks/useGallery';
import { FACE_TYPE_LABELS, FACE_TYPE_OPTIONS, type FaceType, type GalleryQuery, type HairType } from '@/types';
import { makeGalleryStyles } from '@/styles/gallery.styles';

type TypeFilter = 'all' | 'hairstyle' | 'barber_work';

const TYPE_SEGMENTS: Segment<TypeFilter>[] = [
  { value: 'all', label: 'Todos' },
  { value: 'hairstyle', label: 'Cortes' },
  { value: 'barber_work', label: 'Trabajos' },
];

const LIMIT = 20;

export default function GalleryScreen() {
  const theme = useTheme();
  const styles = useThemedStyles(makeGalleryStyles);
  // Deep-link opcional desde el flujo de IA: /gallery?faceType=cuadrado&hairType=liso
  const params = useLocalSearchParams<{ faceType?: FaceType; hairType?: HairType; type?: TypeFilter }>();

  const [type, setType] = useState<TypeFilter>(params.type ?? (params.faceType || params.hairType ? 'hairstyle' : 'all'));
  const [faceType, setFaceType] = useState<FaceType | undefined>(params.faceType);
  const [hairType] = useState<HairType | undefined>(params.hairType);
  const [trending, setTrending] = useState(false);
  const [page, setPage] = useState(1);
  const [zoom, setZoom] = useState<{ uri: string; title: string } | null>(null);

  // Los filtros de corte (rostro/cabello/tendencia) no aplican a trabajos de barbero.
  const workMode = type === 'barber_work';

  const query = useMemo<GalleryQuery>(
    () => ({
      page,
      limit: LIMIT,
      ...(type !== 'all' ? { type } : {}),
      ...(!workMode && faceType ? { faceType } : {}),
      ...(!workMode && hairType ? { hairType } : {}),
      ...(!workMode && trending ? { trending: true } : {}),
    }),
    [page, type, faceType, hairType, trending, workMode],
  );

  const gallery = useGallery(query);
  const items = gallery.data?.items ?? [];
  const total = gallery.data?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / LIMIT));

  // Cualquier cambio de filtro vuelve a la primera página.
  const reset = (fn: () => void) => {
    fn();
    setPage(1);
  };

  return (
    <Screen scroll>
      <AppText variant="title">Galería de trabajos</AppText>
      <AppText variant="caption" muted style={{ marginTop: 4, marginBottom: theme.spacing.lg }}>
        Cortes del catálogo y trabajos reales de nuestros barberos.
      </AppText>

      <View style={styles.filters}>
        <SegmentedTabs
          segments={TYPE_SEGMENTS}
          value={type}
          onChange={(v) => reset(() => setType(v))}
        />

        {!workMode ? (
          <>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={{ flexDirection: 'row', gap: 8 }}>
                <Chip
                  label="Tendencia"
                  icon="cutTrend"
                  selected={trending}
                  onPress={() => reset(() => setTrending((t) => !t))}
                />
                {FACE_TYPE_OPTIONS.map((ft) => (
                  <Chip
                    key={ft}
                    label={FACE_TYPE_LABELS[ft]}
                    selected={faceType === ft}
                    onPress={() => reset(() => setFaceType((cur) => (cur === ft ? undefined : ft)))}
                  />
                ))}
              </View>
            </ScrollView>
            {faceType ? (
              <AppText variant="caption" muted>
                Mostrando cortes recomendados para rostro {FACE_TYPE_LABELS[faceType].toLowerCase()}.
              </AppText>
            ) : null}
          </>
        ) : null}
      </View>

      {gallery.isLoading ? (
        <View style={styles.grid}>
          {[0, 1, 2, 3].map((i) => (
            <View key={i} style={styles.cell}>
              <Skeleton height={160} radius={theme.radius.md} />
            </View>
          ))}
        </View>
      ) : items.length === 0 ? (
        <EmptyState
          icon="images"
          title="Sin resultados"
          message={
            workMode
              ? 'Aún no hay trabajos publicados con este filtro.'
              : 'No hay cortes con estos filtros todavía. Prueba con otra combinación.'
          }
        />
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
                  {item.isTrending ? (
                    <View style={styles.trendingBadge}>
                      <Icon name="cutTrend" size={11} color="#fff" />
                      <AppText variant="caption" color="#fff">
                        Tendencia
                      </AppText>
                    </View>
                  ) : null}
                  <View style={styles.typeTag}>
                    <AppText variant="caption" color="#fff">
                      {item.type === 'hairstyle' ? 'Corte' : 'Trabajo'}
                    </AppText>
                  </View>
                </Pressable>
                <AppText weight="semibold" numberOfLines={1} style={styles.caption}>
                  {item.title}
                </AppText>
                {item.barberName ? (
                  <AppText variant="caption" muted numberOfLines={1}>
                    {item.barberName}
                  </AppText>
                ) : null}
              </View>
            ))}
          </View>

          {totalPages > 1 ? (
            <View style={styles.pager}>
              <Button
                title="Anterior"
                variant="ghost"
                fullWidth={false}
                icon="chevronBack"
                disabled={page <= 1}
                onPress={() => setPage((p) => Math.max(1, p - 1))}
              />
              <AppText variant="caption" muted>
                Página {page} de {totalPages}
              </AppText>
              <Button
                title="Siguiente"
                variant="ghost"
                fullWidth={false}
                iconRight="chevronRight"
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
