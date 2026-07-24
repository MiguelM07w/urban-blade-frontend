import React from 'react';
import { Pressable, View } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { AppText, Icon } from '@/components';
import { useTheme } from '@/theme';
import type { Barber } from '@/types';

function initials(name?: string): string {
  if (!name) return '?';
  const parts = name.trim().split(/\s+/);
  return ((parts[0]?.[0] ?? '') + (parts[1]?.[0] ?? '')).toUpperCase();
}

interface Props {
  barber: Barber;
  selected: boolean;
  onSelect: () => void;
}

/** Tarjeta de perfil de barbero propia del agendamiento (carrusel horizontal). */
export function BarberCard({ barber, selected, onSelect }: Props) {
  const theme = useTheme();

  return (
    <Pressable
      onPress={onSelect}
      style={{
        width: 132,
        padding: theme.spacing.md,
        borderRadius: theme.radius.lg,
        borderWidth: 1.5,
        borderColor: selected ? theme.colors.primary : theme.colors.border,
        backgroundColor: selected ? theme.colors.primarySoft : theme.colors.surface,
        alignItems: 'center',
        marginRight: theme.spacing.md,
        ...(selected ? theme.shadow.gold : null),
      }}
    >
      <View style={{ width: 56, height: 56, borderRadius: 28, overflow: 'hidden', marginBottom: theme.spacing.sm }}>
        {barber.user?.avatar ? (
          <Image source={{ uri: barber.user.avatar }} style={{ width: '100%', height: '100%' }} contentFit="cover" />
        ) : (
          <LinearGradient
            colors={theme.gradients.gold}
            style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}
          >
            <AppText weight="bold" color={theme.colors.onPrimary}>
              {initials(barber.user?.name)}
            </AppText>
          </LinearGradient>
        )}
      </View>

      <AppText weight="semibold" numberOfLines={1} align="center" style={{ fontSize: 13 }}>
        {barber.user?.name ?? 'Barbero'}
      </AppText>

      {barber.specialty?.[0] ? (
        <View
          style={{
            backgroundColor: theme.colors.surfaceAlt,
            borderRadius: theme.radius.pill,
            paddingHorizontal: 8,
            paddingVertical: 2,
            marginTop: 4,
            maxWidth: '100%',
          }}
        >
          <AppText variant="caption" muted numberOfLines={1} style={{ fontSize: 10 }}>
            {barber.specialty[0]}
          </AppText>
        </View>
      ) : null}

      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3, marginTop: 6 }}>
        <Icon name="star" size={11} color={theme.colors.primary} />
        <AppText variant="caption" color={theme.colors.primary} weight="semibold" style={{ fontSize: 11 }}>
          {barber.rating?.toFixed(1) ?? '—'}
        </AppText>
      </View>

      {selected ? (
        <View
          style={{
            position: 'absolute',
            top: 8,
            right: 8,
            width: 18,
            height: 18,
            borderRadius: 9,
            backgroundColor: theme.colors.primary,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Icon name="check" size={10} color={theme.colors.onPrimary} />
        </View>
      ) : null}
    </Pressable>
  );
}
