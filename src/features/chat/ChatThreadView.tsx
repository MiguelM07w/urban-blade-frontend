import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  FlatList,
  Keyboard,
  Platform,
  Pressable,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import { AppText, Icon, Loading } from '@/components';
import { useTheme, useThemedStyles } from '@/theme';
import { useChatThread, useMessages } from '@/hooks/useChat';
import { useCurrentUserId } from '@/hooks/useProfile';
import { useMarkNotificationRead, useNotifications } from '@/hooks/useEngagement';
import { asArray } from '@/lib/collection';
import { formatRelativeTime } from '@/lib/format';
import type { AppNotification, Message } from '@/types';
import { makeChatStyles } from '@/styles/chat.styles';

/** Vista de hilo de chat reutilizable por todos los roles. */
export function ChatThreadView({ conversationId }: { conversationId?: string }) {
  const theme = useTheme();
  const styles = useThemedStyles(makeChatStyles);
  const insets = useSafeAreaInsets();
  const userId = useCurrentUserId();
  const { data: messages, isLoading } = useMessages(conversationId);
  const { connected, send } = useChatThread(conversationId);
  const [text, setText] = useState('');
  const listRef = useRef<FlatList<Message>>(null);

  // Altura real del teclado. Con edge-to-edge en Android, KeyboardAvoidingView no
  // reacomoda bien; medimos el teclado y pegamos la barra de escritura justo encima
  // (estilo WhatsApp), con position:absolute — ver `bottomOffset` más abajo.
  const [keyboard, setKeyboard] = useState(0);
  useEffect(() => {
    const showEvt = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvt = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';
    const show = Keyboard.addListener(showEvt, (e) => setKeyboard(e.endCoordinates?.height ?? 0));
    const hide = Keyboard.addListener(hideEvt, () => setKeyboard(0));
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);

  // Distancia de la barra al borde inferior real de la pantalla: con el teclado
  // abierto, pegada justo encima (altura reportada por el SO, sin restar nada más);
  // cerrado, sobre el área segura inferior (gesture bar / home indicator).
  const bottomOffset = keyboard > 0 ? keyboard : Math.max(insets.bottom, theme.spacing.md);

  // Altura real de la barra (medida), para reservarle espacio al final de la lista
  // y que el último mensaje no quede tapado detrás de ella.
  const [barHeight, setBarHeight] = useState(76);

  // Al abrir/cambiar el teclado, mantén visible el último mensaje.
  useEffect(() => {
    if (keyboard > 0) listRef.current?.scrollToEnd({ animated: true });
  }, [keyboard]);

  // Al abrir el hilo, marca como leídas las notificaciones `nuevo_mensaje` de esta
  // conversación (para vaciar el badge). Guardamos los ids ya marcados para no repetir.
  const { data: notifs } = useNotifications(userId);
  const markRead = useMarkNotificationRead(userId);
  const markedRef = useRef<Set<string>>(new Set());
  useEffect(() => {
    if (!conversationId) return;
    for (const n of asArray<AppNotification>(notifs)) {
      if (
        n &&
        !n.isRead &&
        n.type === 'nuevo_mensaje' &&
        (n.data as { conversationId?: string } | undefined)?.conversationId === conversationId &&
        !markedRef.current.has(n._id)
      ) {
        markedRef.current.add(n._id);
        markRead.mutate(n._id);
      }
    }
    // markRead es estable para este propósito; evitamos incluirlo en deps.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [notifs, conversationId]);

  const onSend = useCallback(async () => {
    const value = text;
    setText('');
    try {
      await send(value);
    } catch {
      setText(value); // restaurar si falla
    }
  }, [text, send]);

  const renderItem = useCallback(
    ({ item }: { item: Message }) => {
      const mine = item.sender === userId;
      return (
        <View style={[styles.bubble, mine ? styles.bubbleMine : styles.bubbleTheirs]}>
          <AppText color={mine ? theme.colors.onPrimary : theme.colors.text}>{item.content}</AppText>
          <AppText
            variant="caption"
            style={{ marginTop: 4, opacity: 0.7 }}
            color={mine ? theme.colors.onPrimary : theme.colors.textMuted}
          >
            {formatRelativeTime(item.createdAt)}
          </AppText>
        </View>
      );
    },
    [userId, styles, theme],
  );

  return (
    <View style={styles.threadContainer}>
      {/* Marca de agua del logo de fondo */}
      <Image
        source={require('../../../assets/urban-blade-logo.png')}
        style={styles.bgLogo}
        contentFit="contain"
        pointerEvents="none"
      />
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: 6,
          paddingHorizontal: theme.spacing.lg,
          paddingVertical: theme.spacing.sm,
        }}
      >
        <View style={[styles.liveDot, { backgroundColor: connected ? theme.colors.success : theme.colors.tabInactive }]} />
        <AppText variant="caption" muted>
          {connected ? 'En línea' : 'Conectando…'}
        </AppText>
      </View>

      {isLoading ? (
        <Loading />
      ) : (
        <FlatList
          ref={listRef}
          style={{ flex: 1 }}
          data={messages ?? []}
          keyExtractor={(m) => m._id}
          renderItem={renderItem}
          contentContainerStyle={[styles.messagesContent, { paddingBottom: theme.spacing.lg + barHeight + bottomOffset }]}
          onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: true })}
          keyboardShouldPersistTaps="handled"
          ListEmptyComponent={
            <AppText variant="body" muted align="center" style={{ marginTop: 40 }}>
              Escribe el primer mensaje.
            </AppText>
          }
        />
      )}

      <View
        onLayout={(e) => setBarHeight(e.nativeEvent.layout.height)}
        style={[styles.inputBar, { bottom: bottomOffset }]}
      >
        <TextInput
          style={[styles.textInput, { color: theme.colors.text, fontFamily: theme.fonts.body }]}
          placeholder="Escribe un mensaje…"
          placeholderTextColor={theme.colors.textMuted}
          value={text}
          onChangeText={setText}
          multiline
        />
        <Pressable
          style={[styles.sendBtn, !text.trim() && { opacity: 0.5 }]}
          onPress={onSend}
          disabled={!text.trim()}
        >
          <Icon name="send" size={20} color={theme.colors.onPrimary} />
        </Pressable>
      </View>
    </View>
  );
}
