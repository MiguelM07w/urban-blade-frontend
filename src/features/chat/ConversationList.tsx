import React from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { useRouter } from 'expo-router';
import {
  AppText,
  Avatar,
  EmptyState,
  Screen,
  SectionHeader,
  Skeleton,
  SkeletonList,
  useToast,
} from '@/components';
import { useTheme, useThemedStyles } from '@/theme';
import { useConversations, useStartChat, type ChatHrefBase } from '@/hooks/useChat';
import { useBarbers } from '@/hooks/useCatalog';
import { useAdmins, useCurrentUserId } from '@/hooks/useProfile';
import { formatRelativeTime } from '@/lib/format';
import type { Conversation } from '@/types';
import { makeChatStyles } from '@/styles/chat.styles';

function otherParticipant(conv: Conversation, userId?: string) {
  const others = conv.participants.filter((p) =>
    typeof p === 'string' ? p !== userId : p._id !== userId,
  );
  const first = others[0] ?? conv.participants[0];
  if (typeof first === 'string' || !first) return { name: 'Conversación', avatar: undefined };
  return { name: first.name ?? 'Conversación', avatar: first.avatar };
}

const firstName = (name?: string) => (name ? name.split(' ')[0] : 'Barbero');

// Vista previa del último mensaje (maneja lastMessage poblado; "Tú:" si es propio).
function lastPreview(conv: Conversation, userId?: string): string {
  const lm = conv.lastMessage;
  if (lm && typeof lm === 'object' && lm.content) {
    return `${lm.sender === userId ? 'Tú: ' : ''}${lm.content}`;
  }
  return 'Inicia la conversación';
}

function lastTime(conv: Conversation): string | undefined {
  const lm = conv.lastMessage;
  if (lm && typeof lm === 'object' && lm.createdAt) return lm.createdAt;
  return conv.lastMessageAt;
}

interface Props {
  hrefBase: ChatHrefBase;
  /** Muestra una fila de barberos arriba para iniciar conversación al instante. */
  showBarbers?: boolean;
  /** Muestra una fila de admins arriba para que el barbero inicie la conversación. */
  showAdmins?: boolean;
}

/** Lista de conversaciones reutilizable + acceso rápido para escribir a un barbero/admin. */
export function ConversationList({ hrefBase, showBarbers = false, showAdmins = false }: Props) {
  const theme = useTheme();
  const styles = useThemedStyles(makeChatStyles);
  const router = useRouter();
  const toast = useToast();
  const userId = useCurrentUserId();
  const { data, isLoading } = useConversations(userId);
  const barbers = useBarbers();
  const admins = useAdmins();
  const chat = useStartChat();

  const conversations = data ?? [];

  const startWith = (otherUserId?: string) =>
    chat.start(otherUserId, hrefBase).catch((e) => toast.showError(e));

  return (
    // opaque: el chat queda fuera del fondo decorativo por rol (pedido del diseño).
    <Screen scroll opaque>
      {/* Acceso rápido: barberos */}
      {showBarbers ? (
        <View style={{ marginBottom: theme.spacing.lg }}>
          <SectionHeader title="Escríbele a un barbero" icon="razor" />
          {barbers.isLoading ? (
            <Skeleton height={96} radius={theme.radius.lg} />
          ) : (
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {(barbers.data ?? []).map((b) => (
                <Pressable
                  key={b._id}
                  onPress={() => startWith(b.user?._id)}
                  style={{ width: 76, alignItems: 'center', marginRight: theme.spacing.md }}
                >
                  <Avatar uri={b.user?.avatar} name={b.user?.name} size={58} ring={b.isBarberOfTheDay} />
                  <AppText variant="caption" numberOfLines={1} style={{ marginTop: 6, maxWidth: 76 }}>
                    {firstName(b.user?.name)}
                  </AppText>
                </Pressable>
              ))}
            </ScrollView>
          )}
        </View>
      ) : null}

      {/* Acceso rápido: admins (para que el barbero les escriba primero) */}
      {showAdmins ? (
        <View style={{ marginBottom: theme.spacing.lg }}>
          <SectionHeader title="Escríbele al admin" icon="shield" />
          {admins.isLoading ? (
            <Skeleton height={96} radius={theme.radius.lg} />
          ) : (
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {(admins.data ?? []).map((a) => (
                <Pressable
                  key={a._id}
                  onPress={() => startWith(a._id)}
                  style={{ width: 76, alignItems: 'center', marginRight: theme.spacing.md }}
                >
                  <Avatar uri={a.avatar} name={a.name} size={58} />
                  <AppText variant="caption" numberOfLines={1} style={{ marginTop: 6, maxWidth: 76 }}>
                    {firstName(a.name)}
                  </AppText>
                </Pressable>
              ))}
            </ScrollView>
          )}
        </View>
      ) : null}

      {/* Conversaciones */}
      <SectionHeader title="Conversaciones" icon="chat" />
      {isLoading ? (
        <SkeletonList count={4} />
      ) : conversations.length === 0 ? (
        showBarbers || showAdmins ? (
          <AppText variant="body" muted style={{ paddingVertical: theme.spacing.lg }}>
            Aún no tienes conversaciones. Toca {showBarbers ? 'un barbero' : 'un admin'} de arriba para empezar.
          </AppText>
        ) : (
          <EmptyState icon="chat" title="Sin conversaciones" message="Tus chats aparecerán aquí." />
        )
      ) : (
        conversations.map((conv) => {
          const other = otherParticipant(conv, userId);
          const time = lastTime(conv);
          return (
            <Pressable
              key={conv._id}
              style={styles.convRow}
              onPress={() => router.push(`${hrefBase}/chat/${conv._id}` as never)}
            >
              <Avatar uri={other.avatar} name={other.name} size={52} />
              <View style={{ flex: 1 }}>
                <AppText variant="subtitle" numberOfLines={1}>
                  {other.name}
                </AppText>
                <AppText variant="caption" muted numberOfLines={1}>
                  {lastPreview(conv, userId)}
                </AppText>
              </View>
              {time ? (
                <AppText variant="caption" muted>
                  {formatRelativeTime(time)}
                </AppText>
              ) : null}
            </Pressable>
          );
        })
      )}
    </Screen>
  );
}
