import React, { useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  useWindowDimensions,
  View,
} from 'react-native';
import { Image } from 'expo-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/theme';
import { AppText } from './AppText';
import { Icon } from './Icon';

interface Props {
  uri?: string;
  visible: boolean;
  onClose: () => void;
  title?: string;
}

/**
 * Visor de imagen a pantalla completa con zoom. En iOS soporta pellizco (ScrollView),
 * y en ambas plataformas botones ＋/− y toque para acercar/alejar, con paneo cuando
 * la imagen supera la pantalla. Incluye botón "Volver" para regresar a la sección.
 */
export function ImageZoomModal({ uri, visible, onClose, title }: Props) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const win = useWindowDimensions();
  const [scale, setScale] = useState(1);

  const baseW = win.width;
  const baseH = win.height * 0.78;

  const reset = () => setScale(1);
  const zoomIn = () => setScale((s) => Math.min(4, +(s + 0.5).toFixed(2)));
  const zoomOut = () => setScale((s) => Math.max(1, +(s - 0.5).toFixed(2)));
  const toggle = () => setScale((s) => (s > 1 ? 1 : 2));
  const handleClose = () => {
    reset();
    onClose();
  };

  const ctrl = {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: 'rgba(255,255,255,0.14)',
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={handleClose} statusBarTranslucent>
      <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.95)' }}>
        {/* Barra superior: volver + título */}
        <View
          style={{
            position: 'absolute',
            top: insets.top + 8,
            left: 0,
            right: 0,
            zIndex: 2,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingHorizontal: theme.spacing.lg,
          }}
        >
          <Pressable
            onPress={handleClose}
            hitSlop={10}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 4,
              paddingVertical: 8,
              paddingHorizontal: 12,
              borderRadius: 22,
              backgroundColor: 'rgba(255,255,255,0.14)',
            }}
            accessibilityRole="button"
            accessibilityLabel="Volver"
          >
            <Icon name="chevronBack" size={18} color="#fff" />
            <AppText color="#fff" weight="semibold">
              Volver
            </AppText>
          </Pressable>
          {title ? (
            <AppText color="#fff" weight="semibold" numberOfLines={1} style={{ flex: 1, textAlign: 'right', marginLeft: 12 }}>
              {title}
            </AppText>
          ) : null}
        </View>

        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', alignItems: 'center' }}
          maximumZoomScale={4}
          minimumZoomScale={1}
          showsVerticalScrollIndicator={false}
          showsHorizontalScrollIndicator={false}
          centerContent
          bouncesZoom
        >
          <Pressable onPress={toggle}>
            {uri ? (
              <Image
                source={{ uri }}
                style={{ width: baseW * scale, height: baseH * scale }}
                contentFit="contain"
              />
            ) : null}
          </Pressable>
        </ScrollView>

        {/* Controles de zoom */}
        <View
          style={{
            position: 'absolute',
            bottom: insets.bottom + 20,
            alignSelf: 'center',
            flexDirection: 'row',
            alignItems: 'center',
            gap: theme.spacing.md,
          }}
        >
          <Pressable onPress={zoomOut} hitSlop={8} style={ctrl} accessibilityLabel="Alejar">
            <AppText color="#fff" style={{ fontSize: 26, lineHeight: 28 }}>
              −
            </AppText>
          </Pressable>
          <Pressable onPress={reset} hitSlop={8} style={ctrl} accessibilityLabel="Restablecer zoom">
            <Icon name="refresh" size={20} color="#fff" />
          </Pressable>
          <Pressable onPress={zoomIn} hitSlop={8} style={ctrl} accessibilityLabel="Acercar">
            <AppText color="#fff" style={{ fontSize: 24, lineHeight: 26 }}>
              ＋
            </AppText>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}
