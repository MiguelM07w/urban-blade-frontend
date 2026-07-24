import React from 'react';
import { Pressable, View } from 'react-native';
import { Image } from 'expo-image';
import { AppText, Icon } from '@/components';
import { useTheme } from '@/theme';
import { useServiceQuote } from '@/hooks/useAppointments';
import { formatCurrency, formatDuration } from '@/lib/format';
import type { Service } from '@/types';

interface Props {
  service: Service;
  selected: boolean;
  onSelect: () => void;
  onZoom: (uri: string, name: string) => void;
}

/** Tarjeta de servicio propia del agendamiento: borde/glow dorado + sello al elegir. */
export function ServiceCard({ service, selected, onSelect, onZoom }: Props) {
  const theme = useTheme();
  const { data: q } = useServiceQuote(service._id);
  const hasDiscount = !!q && q.discount > 0;
  const finalPrice = q ? q.finalPrice : service.price;

  return (
    <Pressable
      onPress={onSelect}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: theme.spacing.md,
        padding: theme.spacing.md,
        borderRadius: theme.radius.lg,
        borderWidth: 1.5,
        borderColor: selected ? theme.colors.primary : theme.colors.border,
        backgroundColor: selected ? theme.colors.primarySoft : theme.colors.surface,
        marginBottom: theme.spacing.md,
        overflow: 'hidden',
        ...(selected ? theme.shadow.gold : null),
      }}
    >
      <Pressable
        onPress={(e) => {
          if (service.image) {
            e.stopPropagation();
            onZoom(service.image, service.name);
          }
        }}
        style={{
          width: 64,
          height: 64,
          borderRadius: theme.radius.md,
          overflow: 'hidden',
          backgroundColor: theme.colors.surfaceAlt,
        }}
      >
        {service.image ? (
          <>
            <Image source={{ uri: service.image }} style={{ width: '100%', height: '100%' }} contentFit="cover" />
            {/* Distintivo de "toca para ampliar", igual que en el resto de la app. */}
            <View
              style={{
                position: 'absolute',
                right: 3,
                bottom: 3,
                width: 18,
                height: 18,
                borderRadius: 9,
                backgroundColor: 'rgba(0,0,0,0.55)',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Icon name="eye" size={11} color="#fff" />
            </View>
          </>
        ) : (
          <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="scissors" size={22} color={theme.colors.textMuted} />
          </View>
        )}
      </Pressable>

      <View style={{ flex: 1 }}>
        <AppText weight="semibold" numberOfLines={1}>
          {service.name}
        </AppText>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 3 }}>
          <Icon name="clock" size={12} color={theme.colors.textMuted} />
          <AppText variant="caption" muted>
            {formatDuration(service.duration)}
          </AppText>
        </View>
      </View>

      <View style={{ alignItems: 'flex-end' }}>
        {hasDiscount ? (
          <AppText variant="caption" muted style={{ textDecorationLine: 'line-through' }}>
            {formatCurrency(q!.basePrice)}
          </AppText>
        ) : null}
        <AppText weight="bold" color={theme.colors.primary}>
          {formatCurrency(finalPrice)}
        </AppText>
      </View>

      {selected ? (
        <View
          style={{
            position: 'absolute',
            top: 8,
            right: 8,
            width: 20,
            height: 20,
            borderRadius: 10,
            backgroundColor: theme.colors.primary,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Icon name="check" size={11} color={theme.colors.onPrimary} />
        </View>
      ) : null}
    </Pressable>
  );
}
