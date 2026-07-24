import React from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Image } from 'expo-image';
import {
  AppText,
  Avatar,
  Card,
  GradientHeader,
  Icon,
  type IconName,
  Screen,
  SectionHeader,
  Skeleton,
} from '@/components';
import { useTheme, useThemedStyles } from '@/theme';
import { useSession } from '@/hooks/useAuth';
import { useBarberOfTheDay, useFeaturedServices, useProducts, usePromotions } from '@/hooks/useCatalog';
import { useMyQueue } from '@/hooks/useQueue';
import { isActiveStatus, waitLabel } from '@/features/queue/utils';
import { NotificationBell } from '@/features/notifications/NotificationBell';
import { FeaturedCut } from '@/features/home/FeaturedCut';
import { formatCurrency } from '@/lib/format';
import { makeHomeStyles } from '@/styles/home.styles';

const QUICK: Array<{ icon: IconName; label: string; href: string }> = [
  { icon: 'calendar', label: 'Reservar', href: '/(client)/(tabs)/book' },
  { icon: 'sparkles', label: 'Estilo IA', href: '/(client)/(tabs)/ai' },
  { icon: 'images', label: 'Galería', href: '/(client)/gallery' },
  { icon: 'location', label: 'Ubicación', href: '/(client)/location' },
];

export default function HomeScreen() {
  const theme = useTheme();
  const styles = useThemedStyles(makeHomeStyles);
  const router = useRouter();
  const { user } = useSession();

  const botd = useBarberOfTheDay();
  const featured = useFeaturedServices();
  const promos = usePromotions();
  const products = useProducts();
  const myQueue = useMyQueue();

  const firstName = user?.name?.split(' ')[0] ?? '';
  const queueEntry = myQueue.data && isActiveStatus(myQueue.data.status) ? myQueue.data : null;
  const queueCalled = queueEntry?.status === 'llamado';

  return (
    <Screen scroll padded={false} edges={['bottom']} gradient>
      {/* Hero con degradado + accesos rápidos */}
      <GradientHeader
        title={`Hola, ${firstName} 👋`}
        subtitle="Bienvenido a Urban Blade"
        right={
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.sm }}>
            <NotificationBell onPress={() => router.push('/(client)/profile/notifications')} />
            <Avatar uri={user?.avatar} name={user?.name} size={46} ring />
          </View>
        }
      >
        <View style={styles.quickRow}>
          {QUICK.map((q) => (
            <Pressable
              key={q.label}
              style={styles.quickAction}
              onPress={() => router.push(q.href as never)}
            >
              <View style={styles.quickIconWrap}>
                <Icon name={q.icon} size={22} color={theme.colors.primary} />
              </View>
              <AppText variant="label">{q.label}</AppText>
            </Pressable>
          ))}
        </View>
      </GradientHeader>

      <View style={styles.content}>
        {/* Fila virtual — muestra el estado en vivo si el cliente ya está en la fila */}
        <Card
          onPress={() => router.push('/(client)/queue')}
          style={{ marginBottom: theme.spacing.xl }}
        >
          <View style={styles.botdRow}>
            <View style={styles.quickIconWrap}>
              <Icon name="pending" size={22} color={theme.colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              {queueEntry ? (
                <>
                  <AppText variant="subtitle">
                    {queueCalled ? '¡Es tu turno!' : 'Estás en la fila'}
                  </AppText>
                  <AppText variant="caption" color={theme.colors.primary} weight="semibold">
                    {queueCalled
                      ? 'Acércate con tu barbero'
                      : `Posición #${queueEntry.position} · ${waitLabel(queueEntry.estimatedWaitMinutes)}`}
                  </AppText>
                </>
              ) : (
                <>
                  <AppText variant="subtitle">Fila virtual</AppText>
                  <AppText variant="caption" muted>
                    ¿Llegaste sin cita? Toma tu turno aquí.
                  </AppText>
                </>
              )}
            </View>
            <Icon name="chevronRight" size={20} color={theme.colors.textMuted} />
          </View>
        </Card>

        {/* Barbero del día */}
        <SectionHeader title="Barbero del día" icon="scissors" />
        {botd.isLoading ? (
          <Skeleton height={96} radius={theme.radius.lg} />
        ) : botd.data ? (
          <Card onPress={() => router.push(`/(client)/barber/${botd.data._id}`)}>
            <View style={styles.botdRow}>
              <View style={{ position: 'relative' }}>
                <Avatar uri={botd.data.user?.avatar} name={botd.data.user?.name} size={62} ring />
                <View style={styles.botdMedal}>
                  <Icon name="medal" size={13} color={theme.colors.onPrimary} />
                </View>
              </View>
              <View style={{ flex: 1 }}>
                <AppText variant="subtitle" numberOfLines={1}>
                  {botd.data.user?.name}
                </AppText>
                <AppText variant="caption" muted numberOfLines={1}>
                  {botd.data.specialty?.join(' · ') || 'Barbero'}
                </AppText>
                <View style={styles.ratingRow}>
                  <Icon name="star" size={13} color={theme.colors.primary} />
                  <AppText variant="caption" color={theme.colors.primary} weight="semibold">
                    {botd.data.rating?.toFixed(1) ?? '—'}
                  </AppText>
                  <AppText variant="caption" muted>
                    ({botd.data.totalReviews ?? 0} reseñas)
                  </AppText>
                </View>
              </View>
              <View style={styles.botdChevron}>
                <Icon name="chevronRight" size={18} color={theme.colors.primary} />
              </View>
            </View>
          </Card>
        ) : (
          <Card>
            <AppText variant="body" muted>
              Aún no hay barbero del día.
            </AppText>
          </Card>
        )}

        {/* Corte del mes */}
        <View style={styles.section}>
          <SectionHeader title="Corte del mes" icon="cutTrend" />
          {featured.isLoading ? (
            <Skeleton height={360} radius={theme.radius.xl} />
          ) : (featured.data?.length ?? 0) > 0 ? (
            featured.data!.map((s, i) => (
              <View key={s._id} style={i > 0 ? { marginTop: theme.spacing.md } : undefined}>
                <FeaturedCut service={s} />
              </View>
            ))
          ) : (
            <Card>
              <AppText variant="body" muted>
                Pronto anunciaremos el corte destacado del mes.
              </AppText>
            </Card>
          )}
        </View>

        {/* Promociones */}
        <View style={styles.section}>
          <SectionHeader title="Promociones" icon="gift" />
          {promos.isLoading ? (
            <Skeleton height={170} radius={theme.radius.lg} />
          ) : (promos.data?.length ?? 0) > 0 ? (
            promos.data!.map((p) => (
              <Card key={p._id} style={{ marginBottom: theme.spacing.md }}>
                {p.image ? (
                  <Image source={{ uri: p.image }} style={styles.promoImage} contentFit="cover" />
                ) : null}
                <AppText variant="subtitle">{p.title}</AppText>
                {p.description ? (
                  <AppText variant="body" muted style={{ marginTop: 4 }}>
                    {p.description}
                  </AppText>
                ) : null}
              </Card>
            ))
          ) : (
            <Card>
              <AppText variant="body" muted>
                No hay promociones activas por ahora.
              </AppText>
            </Card>
          )}
        </View>

        {/* Nuestra tienda */}
        <View style={styles.section}>
          <SectionHeader
            title="Nuestra tienda"
            icon="store"
            actionLabel="Ver todos"
            onAction={() => router.push('/(client)/store')}
          />
          {products.isLoading ? (
            <Skeleton height={190} radius={theme.radius.lg} />
          ) : (products.data?.length ?? 0) > 0 ? (
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {products.data!.slice(0, 8).map((p, i) => (
                <Card
                  key={p._id}
                  style={{
                    ...styles.featuredCard,
                    width: 160,
                    marginRight: i === Math.min(products.data!.length, 8) - 1 ? 0 : theme.spacing.md,
                  }}
                  onPress={() => router.push(`/(client)/store/${p._id}`)}
                >
                  {p.image ? (
                    <Image source={{ uri: p.image }} style={styles.featuredImage} contentFit="cover" />
                  ) : (
                    <View style={[styles.featuredImage, { alignItems: 'center', justifyContent: 'center' }]}>
                      <Icon name="store" size={30} color={theme.colors.textMuted} />
                    </View>
                  )}
                  <AppText weight="semibold" numberOfLines={1}>
                    {p.name}
                  </AppText>
                  <View
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      marginTop: 4,
                    }}
                  >
                    <AppText variant="caption" muted numberOfLines={1} style={{ flex: 1 }}>
                      {p.brand || 'Producto'}
                    </AppText>
                    <AppText variant="caption" weight="bold" color={theme.colors.primary}>
                      {formatCurrency(p.price)}
                    </AppText>
                  </View>
                </Card>
              ))}
            </ScrollView>
          ) : (
            <Card>
              <AppText variant="body" muted>
                Pronto tendremos productos disponibles en la tienda.
              </AppText>
            </Card>
          )}
        </View>
      </View>
    </Screen>
  );
}