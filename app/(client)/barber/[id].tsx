import React, { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Image } from 'expo-image';
import {
  AppText,
  Avatar,
  BackHeader,
  Button,
  Card,
  Chip,
  ChipGroup,
  Icon,
  ImageZoomModal,
  Screen,
  SectionHeader,
  SkeletonList,
  StarRating,
  useToast,
} from '@/components';
import { useTheme, useThemedStyles } from '@/theme';
import { useBarber, useBarberPortfolio, useBarberReviews, useBarberStats } from '@/hooks/useCatalog';
import { useStartChat } from '@/hooks/useChat';
import { formatShortDate } from '@/lib/format';
import { makeBarberDetailStyles } from '@/styles/barberDetail.styles';
import type { Review } from '@/types';

const reviewClientName = (r: Review): string =>
  typeof r.client === 'object' && r.client ? r.client.name ?? 'Cliente' : 'Cliente';
const reviewClientAvatar = (r: Review): string | undefined =>
  typeof r.client === 'object' && r.client ? r.client.avatar : undefined;

export default function BarberDetailScreen() {
  const theme = useTheme();
  const styles = useThemedStyles(makeBarberDetailStyles);
  const router = useRouter();
  const toast = useToast();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: barber, isLoading } = useBarber(id);
  const portfolio = useBarberPortfolio(id);
  const stats = useBarberStats(id);
  const reviews = useBarberReviews(id);
  const chat = useStartChat();

  const [zoomUri, setZoomUri] = useState<string | undefined>();

  if (isLoading) {
    return (
      <Screen scroll>
        <BackHeader title="Barbero" />
        <SkeletonList count={3} />
      </Screen>
    );
  }
  if (!barber) {
    return (
      <Screen scroll>
        <BackHeader title="Barbero" />
        <AppText variant="body" muted>
          No encontramos este barbero.
        </AppText>
      </Screen>
    );
  }

  return (
    <Screen scroll>
      <BackHeader title="Barbero" />
      {/* Encabezado centrado (sin banner ni contenedor detrás del avatar) */}
      <View style={styles.header}>
        <View style={styles.avatarWrap}>
          <Avatar uri={barber.user?.avatar} name={barber.user?.name} size={98} ring />
          <View style={styles.medalBadge}>
            <Icon name="medal" size={15} color={theme.colors.onPrimary} />
          </View>
        </View>
        <AppText variant="title" style={{ marginTop: theme.spacing.md }} numberOfLines={1}>
          {barber.user?.name}
        </AppText>
        <View style={styles.ratingPill}>
          <StarRating value={barber.rating ?? 0} size={13} />
          <AppText variant="caption" color={theme.colors.primary} weight="semibold">
            {barber.rating?.toFixed(1) ?? '—'} · {barber.totalReviews ?? 0} reseñas
          </AppText>
        </View>
        {barber.experience ? (
          <AppText variant="caption" muted style={{ marginTop: 6 }}>
            {barber.experience} años de experiencia
          </AppText>
        ) : null}
      </View>

        <View>
        {/* Especialidades */}
        {barber.specialty?.length ? (
          <View style={{ marginBottom: theme.spacing.lg }}>
            <AppText variant="label" muted style={{ marginBottom: theme.spacing.sm }}>
              Especialidades
            </AppText>
            <ChipGroup>
              {barber.specialty.map((s) => (
                <Chip key={s} label={s} icon="cutTrend" />
              ))}
            </ChipGroup>
          </View>
        ) : null}

        {/* Stats */}
        {stats.data ? (
          <View style={styles.statsRow}>
            <StatCard label="Cortes" value={stats.data.completadas} />
            <StatCard label="Total" value={stats.data.total} />
            <StatCard label="Cancel." value={stats.data.canceladas} />
          </View>
        ) : null}

        {/* Bio */}
        {barber.bio ? (
          <Card style={{ marginBottom: theme.spacing.md }}>
            <AppText variant="label" muted style={{ marginBottom: theme.spacing.xs }}>
              Sobre mí
            </AppText>
            <AppText variant="body" muted style={{ lineHeight: 22 }}>
              {barber.bio}
            </AppText>
          </Card>
        ) : null}

        {/* Portafolio (ampliable) */}
        {(portfolio.data?.length ?? 0) > 0 ? (
          <View style={{ marginTop: theme.spacing.sm }}>
            <SectionHeader title="Portafolio" icon="images" />
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {portfolio.data!.map((uri, i) => (
                <Pressable key={i} style={styles.portfolioCell} onPress={() => setZoomUri(uri)}>
                  <Image source={{ uri }} style={styles.portfolioImg} contentFit="cover" />
                  <View style={styles.expandBadge}>
                    <Icon name="eye" size={11} color="#fff" />
                    <AppText variant="caption" color="#fff">
                      Ver
                    </AppText>
                  </View>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        ) : null}

        {/* Reseñas */}
        {(reviews.data?.length ?? 0) > 0 ? (
          <View style={{ marginTop: theme.spacing.xl }}>
            <SectionHeader title="Reseñas" icon="star" />
            {reviews.data!.map((r) => (
              <Card key={r._id} style={{ marginBottom: theme.spacing.md }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.md }}>
                  <Avatar uri={reviewClientAvatar(r)} name={reviewClientName(r)} size={40} />
                  <View style={{ flex: 1 }}>
                    <AppText weight="semibold">{reviewClientName(r)}</AppText>
                    <StarRating value={r.rating} size={13} style={{ marginTop: 2 }} />
                  </View>
                  <AppText variant="caption" muted>
                    {formatShortDate(r.createdAt)}
                  </AppText>
                </View>
                {r.comment ? (
                  <AppText variant="body" muted style={{ marginTop: theme.spacing.sm, lineHeight: 20 }}>
                    {r.comment}
                  </AppText>
                ) : null}
                {r.photos?.length ? (
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: theme.spacing.sm }}>
                    {r.photos.map((uri, i) => (
                      <Pressable key={i} onPress={() => setZoomUri(uri)}>
                        <Image source={{ uri }} style={styles.reviewPhoto} contentFit="cover" />
                      </Pressable>
                    ))}
                  </ScrollView>
                ) : null}
              </Card>
            ))}
          </View>
        ) : null}

        <View style={{ height: theme.spacing.xl }} />
        <Button
          title="Enviar mensaje"
          icon="chat"
          variant="secondary"
          loading={chat.isPending}
          disabled={!barber.user?._id}
          onPress={() => chat.start(barber.user?._id, '/(client)').catch((e) => toast.showError(e))}
          style={{ marginBottom: theme.spacing.md }}
        />
        <Button
          title="Reservar con este barbero"
          icon="calendar"
          onPress={() => router.push(`/(client)/(tabs)/book?barberId=${barber._id}`)}
        />
      </View>

      <ImageZoomModal
        uri={zoomUri}
        visible={!!zoomUri}
        onClose={() => setZoomUri(undefined)}
        title={barber.user?.name}
      />
    </Screen>
  );
}

function StatCard({ label, value }: { label: string; value: number }) {
  const theme = useTheme();
  const styles = useThemedStyles(makeBarberDetailStyles);
  return (
    <View style={styles.statCard}>
      <AppText variant="title" color={theme.colors.primary}>
        {value}
      </AppText>
      <AppText variant="caption" muted>
        {label}
      </AppText>
    </View>
  );
}
