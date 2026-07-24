import React from 'react';
import { Switch, View } from 'react-native';
import { useRouter } from 'expo-router';
import { AppText, Avatar, Card, EmptyState, Icon, IconButton, Skeleton, useToast } from '@/components';
import { AdminScreen } from '@/features/admin/AdminScreen';
import { useTheme } from '@/theme';
import { useBarbers } from '@/hooks/useCatalog';
import { useSetBarberOfTheDay } from '@/hooks/useAdmin';
import { useStartChat } from '@/hooks/useChat';

export default function AdminBarbersList() {
  const theme = useTheme();
  const router = useRouter();
  const toast = useToast();
  const { data, isLoading } = useBarbers();
  const setBotd = useSetBarberOfTheDay();
  const chat = useStartChat();

  const onToggle = async (id: string, value: boolean) => {
    try {
      await setBotd.mutateAsync({ id, body: { isBarberOfTheDay: value } });
      toast.showSuccess(value ? 'Marcado como barbero del día.' : 'Desmarcado.');
    } catch (e) {
      toast.showError(e);
    }
  };

  return (
    <AdminScreen title="Barberos" subtitle="Barbero del día" onBack={() => router.back()}>
      {isLoading ? (
        <Skeleton height={80} />
      ) : !data || data.length === 0 ? (
        <EmptyState icon="razor" title="Sin barberos" />
      ) : (
        data.map((b) => (
          <Card key={b._id} style={{ marginBottom: theme.spacing.md }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.md }}>
              <Avatar uri={b.user?.avatar} name={b.user?.name} size={52} ring={b.isBarberOfTheDay} />
              <View style={{ flex: 1 }}>
                <AppText variant="subtitle">{b.user?.name}</AppText>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 }}>
                  <Icon name="star" size={13} color={theme.colors.primary} />
                  <AppText variant="caption" muted>
                    {b.rating?.toFixed(1) ?? '—'} · {b.specialty?.join(', ') || 'Barbero'}
                  </AppText>
                </View>
              </View>
              <IconButton
                icon="chat"
                variant="soft"
                size={40}
                onPress={() => chat.start(b.user?._id, '/(admin)').catch((e) => toast.showError(e))}
              />
              <View style={{ alignItems: 'center' }}>
                <Switch
                  value={b.isBarberOfTheDay}
                  onValueChange={(v) => onToggle(b._id, v)}
                  trackColor={{ true: theme.colors.primary, false: theme.colors.surfaceAlt }}
                  thumbColor={theme.colors.surface}
                />
                <AppText variant="caption" muted style={{ marginTop: 2 }}>
                  Del día
                </AppText>
              </View>
            </View>
          </Card>
        ))
      )}
    </AdminScreen>
  );
}
