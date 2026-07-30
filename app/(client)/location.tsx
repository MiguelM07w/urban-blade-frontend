import React from 'react';
import { Linking, Pressable, View } from 'react-native';
import { AppText, BackHeader, Button, Card, Icon, SectionHeader, Screen, SkeletonList } from '@/components';
import { useTheme, useThemedStyles } from '@/theme';
import { useConfigMap } from '@/hooks/useConfig';
import { DAY_LABELS } from '@/lib/days';
import { makeEngagementStyles } from '@/styles/engagement.styles';

export default function LocationScreen() {
  const theme = useTheme();
  const styles = useThemedStyles(makeEngagementStyles);
  const { data: config, isLoading } = useConfigMap();

  if (isLoading) {
    return (
      <Screen scroll>
        <BackHeader title="Ubicación" />
        <SkeletonList count={2} />
      </Screen>
    );
  }

  const coords = config?.coordinates;
  const gmaps =
    config?.googleMapsUrl ||
    (coords ? `https://www.google.com/maps/search/?api=1&query=${coords.lat},${coords.lng}` : undefined);
  const waze =
    config?.wazeUrl || (coords ? `https://waze.com/ul?ll=${coords.lat},${coords.lng}&navigate=yes` : undefined);

  const infoRow = (icon: 'location' | 'phone', text: string, onPress?: () => void) => {
    const inner = (
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.sm, marginTop: theme.spacing.sm }}>
        <View style={{ width: 32, height: 32, borderRadius: 10, backgroundColor: theme.colors.surfaceAlt, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name={icon} size={16} color={theme.colors.primary} />
        </View>
        <AppText variant="body" color={onPress ? theme.colors.primary : theme.colors.text} style={{ flex: 1 }}>
          {text}
        </AppText>
      </View>
    );
    return onPress ? <Pressable onPress={onPress}>{inner}</Pressable> : inner;
  };

  return (
    <Screen scroll>
      <BackHeader title="Ubicación" />

      <Card style={{ marginBottom: theme.spacing.lg }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.md }}>
          <View style={{ width: 48, height: 48, borderRadius: 14, backgroundColor: theme.colors.primarySoft, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="location" size={24} color={theme.colors.primary} />
          </View>
          <AppText variant="title" style={{ flex: 1 }}>
            {config?.name ?? 'Urban Blade'}
          </AppText>
        </View>
        {config?.address ? infoRow('location', config.address) : null}
        {config?.phone ? infoRow('phone', config.phone, () => Linking.openURL(`tel:${config.phone}`)) : null}
      </Card>

      <View style={{ gap: theme.spacing.md }}>
        {gmaps ? <Button title="Abrir en Google Maps" icon="location" onPress={() => Linking.openURL(gmaps)} /> : null}
        {waze ? <Button title="Abrir en Waze" icon="send" variant="secondary" onPress={() => Linking.openURL(waze)} /> : null}
      </View>

      {(config?.openingHours?.length ?? 0) > 0 ? (
        <View style={{ marginTop: theme.spacing.xl }}>
          <SectionHeader title="Horario" icon="clock" />
          <Card>
            {config!.openingHours!.map((h, i) => (
              <View key={i} style={styles.historyRow}>
                <AppText variant="body" weight="semibold">
                  {DAY_LABELS[h.dayOfWeek] ?? h.dayOfWeek}
                </AppText>
                <AppText variant="body" color={h.isClosed ? theme.colors.textMuted : theme.colors.primary} weight={h.isClosed ? undefined : 'semibold'}>
                  {h.isClosed ? 'Cerrado' : `${h.open} – ${h.close}`}
                </AppText>
              </View>
            ))}
          </Card>
        </View>
      ) : null}

      <View style={{ height: theme.spacing.xxl }} />
    </Screen>
  );
}
