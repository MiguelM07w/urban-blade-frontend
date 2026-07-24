import React from 'react';
import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText, Avatar, Badge, Button, ListRow, Screen, useToast } from '@/components';
import type { IconName } from '@/components';
import { useTheme, useThemedStyles } from '@/theme';
import { useLogout, useSession } from '@/hooks/useAuth';
import { useCurrentUserId, useUser } from '@/hooks/useProfile';
import { FACE_TYPE_LABELS, HAIR_TYPE_LABELS } from '@/types';
import { makeProfileStyles } from '@/styles/profile.styles';

type Href = Parameters<ReturnType<typeof useRouter>['push']>[0];

const MENU: Array<{ icon: IconName; label: string; subtitle: string; href: Href }> = [
  { icon: 'edit', label: 'Editar perfil', subtitle: 'Nombre, foto, tipo de rostro y cabello', href: '/(client)/profile/edit' },
  { icon: 'heart', label: 'Estilos favoritos', subtitle: 'Los cortes que guardaste', href: '/(client)/profile/favorites' },
  { icon: 'history', label: 'Historial de cortes', subtitle: 'Tus visitas anteriores', href: '/(client)/profile/history' },
  { icon: 'receipt', label: 'Recibos', subtitle: 'Comprobantes de pago', href: '/(client)/profile/tickets' },
  { icon: 'cash', label: 'Pagos', subtitle: 'Historial y estado de tus pagos', href: '/(client)/profile/payments' },
  { icon: 'store', label: 'Mis compras', subtitle: 'Productos comprados y su estado', href: '/(client)/orders' },
  { icon: 'bell', label: 'Notificaciones', subtitle: 'Recordatorios y novedades', href: '/(client)/profile/notifications' },
  { icon: 'gift', label: 'Fidelización', subtitle: 'Puntos, nivel y referidos', href: '/(client)/loyalty' },
  { icon: 'shield', label: 'Trust Score', subtitle: 'Tu reputación de reservas', href: '/(client)/trust-score' },
  { icon: 'location', label: 'Ubicación', subtitle: 'Cómo llegar a la barbería', href: '/(client)/location' },
];

export default function ProfileScreen() {
  const theme = useTheme();
  const styles = useThemedStyles(makeProfileStyles);
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const toast = useToast();
  const { user } = useSession();
  const userId = useCurrentUserId();
  const profile = useUser(userId);
  const logout = useLogout();

  const hairType = profile.data?.hairType;
  const faceType = profile.data?.faceType;

  const onLogout = async () => {
    try {
      await logout.mutateAsync();
    } catch (e) {
      toast.showError(e);
    }
  };

  return (
    <Screen scroll padded={false} edges={['bottom']}>
      {/* Header hero con el mismo lenguaje premium del de Inicio, pero el contenido de Perfil. */}
      <View style={styles.heroWrap}>
        <LinearGradient
          colors={theme.gradients.hero}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.heroGrad, { paddingTop: insets.top + theme.spacing.lg }]}
        >
          {/* Decoración premium */}
          <View style={styles.heroFrame} pointerEvents="none" />
          <View style={styles.heroGlow} pointerEvents="none" />
          <View style={styles.heroGlow2} pointerEvents="none" />
          <View style={styles.heroLine} pointerEvents="none" />

          {/* Contenido propio de Perfil (centrado) */}
          <View style={{ alignItems: 'center' }}>
            <Avatar uri={user?.avatar} name={user?.name} size={96} ring />
            <AppText variant="title" style={{ marginTop: theme.spacing.md }} numberOfLines={1}>
              {user?.name}
            </AppText>
            <AppText variant="caption" muted numberOfLines={1}>
              {user?.email}
            </AppText>
            {hairType || faceType ? (
              <View style={styles.chips}>
                {hairType ? <Badge label={`Cabello: ${HAIR_TYPE_LABELS[hairType]}`} tone="primary" icon="cutTrend" /> : null}
                {faceType ? <Badge label={`Rostro: ${FACE_TYPE_LABELS[faceType]}`} tone="neutral" icon="person" /> : null}
              </View>
            ) : null}
          </View>
        </LinearGradient>
      </View>

      {/* Menú */}
      <View style={styles.content}>
        {MENU.map((item) => (
          <ListRow
            key={item.label}
            icon={item.icon}
            title={item.label}
            subtitle={item.subtitle}
            onPress={() => router.push(item.href)}
          />
        ))}

        <Button
          title="Cerrar sesión"
          variant="ghost"
          icon="logout"
          onPress={onLogout}
          loading={logout.isPending}
          style={{ marginTop: theme.spacing.lg }}
        />
      </View>
    </Screen>
  );
}
