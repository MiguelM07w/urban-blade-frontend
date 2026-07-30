import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { AppText, BackHeader, Badge, Button, Icon, ImageZoomModal, Screen, SkeletonList } from '@/components';
import { useTheme } from '@/theme';
import { useService } from '@/hooks/useCatalog';
import { ServicePrice } from '@/features/pricing/ServicePrice';
import { SERVICE_CATEGORY_LABELS } from '@/types';
import { formatDuration } from '@/lib/format';

export default function ServiceDetailScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: service, isLoading } = useService(id);
  const [zoom, setZoom] = useState(false);
  // Relación de aspecto real de la imagen: se muestra tal cual se subió (sin recortes).
  const [ratio, setRatio] = useState<number | undefined>();

  if (isLoading) {
    return (
      <Screen scroll>
        <BackHeader title="Servicio" />
        <SkeletonList count={3} />
      </Screen>
    );
  }
  if (!service) {
    return (
      <Screen scroll>
        <BackHeader title="Servicio" />
        <AppText variant="body" muted>
          No encontramos este servicio.
        </AppText>
      </Screen>
    );
  }

  return (
    <Screen scroll>
      <BackHeader title="Servicio" />
      {service.image ? (
        <Pressable onPress={() => setZoom(true)} style={{ marginBottom: theme.spacing.lg }}>
          <Image
            source={{ uri: service.image }}
            style={{
              width: '100%',
              aspectRatio: ratio ?? 4 / 3,
              borderRadius: theme.radius.xl,
              backgroundColor: theme.colors.surfaceAlt,
            }}
            contentFit="cover"
            onLoad={(e) => {
              const { width, height } = e.source;
              if (width && height) setRatio(width / height);
            }}
          />
          {/* Degradado sutil inferior para asentar los distintivos */}
          <LinearGradient
            colors={['transparent', 'rgba(0,0,0,0.45)']}
            style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: '45%', borderRadius: theme.radius.xl }}
            pointerEvents="none"
          />
          {/* Categoría flotante */}
          <View
            style={{
              position: 'absolute',
              top: theme.spacing.md,
              left: theme.spacing.md,
              flexDirection: 'row',
              alignItems: 'center',
              gap: 5,
              backgroundColor: 'rgba(15,15,17,0.6)',
              borderRadius: theme.radius.pill,
              paddingHorizontal: 12,
              paddingVertical: 5,
            }}
          >
            <Icon name="cutTrend" size={13} color={theme.colors.primary} />
            <AppText variant="caption" color="#fff" weight="semibold">
              {SERVICE_CATEGORY_LABELS[service.category]}
            </AppText>
          </View>
          {/* Ampliar */}
          <View
            style={{
              position: 'absolute',
              right: theme.spacing.md,
              bottom: theme.spacing.md,
              flexDirection: 'row',
              alignItems: 'center',
              gap: 4,
              backgroundColor: 'rgba(0,0,0,0.55)',
              borderRadius: theme.radius.sm,
              paddingHorizontal: 10,
              paddingVertical: 5,
            }}
          >
            <Icon name="eye" size={13} color="#fff" />
            <AppText variant="caption" color="#fff">
              Ampliar
            </AppText>
          </View>
        </Pressable>
      ) : (
        <Badge label={SERVICE_CATEGORY_LABELS[service.category]} tone="primary" icon="cutTrend" style={{ marginBottom: theme.spacing.md }} />
      )}

      {/* Nombre + acento dorado */}
      <AppText variant="title">{service.name}</AppText>
      <View
        style={{
          width: 46,
          height: 3,
          borderRadius: 2,
          backgroundColor: theme.colors.primary,
          marginTop: theme.spacing.sm,
        }}
      />

      {/* Precio + duración */}
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: theme.spacing.lg, marginTop: theme.spacing.lg }}>
        <ServicePrice serviceId={service._id} basePrice={service.price} variant="detail" showPromo />
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 5,
            backgroundColor: theme.colors.surfaceAlt,
            borderRadius: theme.radius.pill,
            paddingHorizontal: theme.spacing.md,
            paddingVertical: 6,
            marginTop: 2,
          }}
        >
          <Icon name="clock" size={14} color={theme.colors.textMuted} />
          <AppText variant="caption" muted>
            {formatDuration(service.duration)}
          </AppText>
        </View>
      </View>

      {/* Descripción con barra de acento */}
      {service.description ? (
        <View style={{ flexDirection: 'row', gap: theme.spacing.md, marginTop: theme.spacing.xl }}>
          <View style={{ width: 3, borderRadius: 2, backgroundColor: theme.colors.primarySoft }} />
          <AppText variant="body" muted style={{ flex: 1, lineHeight: 22 }}>
            {service.description}
          </AppText>
        </View>
      ) : null}

      <View style={{ height: theme.spacing.xl }} />
      <Button
        title="Reservar este servicio"
        icon="calendar"
        onPress={() => router.push(`/(client)/(tabs)/book?serviceId=${service._id}`)}
      />

      <ImageZoomModal
        uri={service.image}
        visible={zoom}
        onClose={() => setZoom(false)}
        title={service.name}
      />
    </Screen>
  );
}
