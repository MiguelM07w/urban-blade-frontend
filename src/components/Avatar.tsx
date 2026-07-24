import React from 'react';
import { View, Platform } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '@/theme';
import { AppText } from './AppText';

interface Props {
  uri?: string | null;
  name?: string;
  size?: number;
  /** Anillo dorado alrededor (para destacar, p.ej. barbero del día). */
  ring?: boolean;
}

function initials(name?: string): string {
  if (!name) return '?';
  const parts = name.trim().split(/\s+/).slice(0, 2);
  return parts.map((p) => p[0]?.toUpperCase() ?? '').join('') || '?';
}

export function Avatar({ uri, name, size = 48, ring = false }: Props) {
  const theme = useTheme();
  const { colors, gradients } = theme;
  const isDark = colors.scheme === 'dark';

  const avatarRadius = size / 2;

  // Sombra base profunda (efecto flotante)
  const baseShadow = Platform.select({
    ios: {
      shadowColor: '#000000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: isDark ? 0.7 : 0.25,
      shadowRadius: 6,
    },
    android: {
      elevation: isDark ? 8 : 5,
    },
  });

  // Halo dorado intenso para el anillo
  const ringShadow = Platform.select({
    ios: {
      shadowColor: '#C79A3B',
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: isDark ? 0.9 : 0.6,
      shadowRadius: 12,
    },
    android: {
      elevation: 14,
    },
  });

  // Efecto cristal amplificado (más visible)
  const glossOverlay = (
    <LinearGradient
      colors={isDark 
        ? ['rgba(255,255,255,0.35)', 'rgba(255,255,255,0.0)'] 
        : ['rgba(255,255,255,0.65)', 'rgba(255,255,255,0.0)']}
      start={{ x: 0, y: 0 }}
      end={{ x: 0, y: 1 }}
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: '60%', // Cubrimos más área para que el brillo sea claro
        borderTopLeftRadius: avatarRadius,
        borderTopRightRadius: avatarRadius,
        overflow: 'hidden',
      }}
      pointerEvents="none"
    />
  );

  const innerContent = uri ? (
    <Image
      source={{ uri }}
      style={{
        width: size,
        height: size,
        borderRadius: avatarRadius,
        backgroundColor: colors.surfaceAlt,
        borderWidth: 1.5, // Borde más grueso
        borderColor: isDark ? 'rgba(199,154,59,0.4)' : 'rgba(140,109,36,0.2)', // Tinte dorado de marca
      }}
      contentFit="cover"
      transition={150}
    />
  ) : (
    <LinearGradient
      colors={gradients.gold}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={{
        width: size,
        height: size,
        borderRadius: avatarRadius,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <AppText 
        color="#000000" 
        weight="bold" 
        style={{ 
          fontSize: size * 0.4,
          lineHeight: Math.floor(size * 0.5),
          // Efecto grabado profundo: sombra blanca abajo, sombra oscura arriba
          textShadowColor: 'rgba(255, 255, 255, 0.6)',
          textShadowOffset: { width: 0, height: 1 },
          textShadowRadius: 2,
        }}
      >
        {initials(name)}
      </AppText>
    </LinearGradient>
  );

  const contentWithGloss = (
    <View style={{ width: size, height: size, borderRadius: avatarRadius, overflow: 'hidden' }}>
      {innerContent}
      {glossOverlay}
    </View>
  );

  if (!ring) {
    return (
      <View style={[baseShadow]}>
        {contentWithGloss}
      </View>
    );
  }

  // Lógica del Anillo Dorado (más grueso)
  const pad = Math.max(3, size * 0.08); // Aumentado a 8% para un anillo más ostentoso
  const outerSize = size + pad * 2;
  const outerRadius = outerSize / 2;

  return (
    <View style={[{ width: outerSize, height: outerSize, borderRadius: outerRadius }, ringShadow]}>
      <LinearGradient
        colors={gradients.gold}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{
          width: outerSize,
          height: outerSize,
          borderRadius: outerRadius,
          padding: pad,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {/* Hueco interno con efecto bisel (borde oscuro sutil) */}
        <View
          style={{
            width: size,
            height: size,
            borderRadius: avatarRadius,
            backgroundColor: colors.background,
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'hidden',
            borderWidth: 1, // Crea la ilusión de profundidad en el metal
            borderColor: isDark ? 'rgba(0,0,0,0.5)' : 'rgba(0,0,0,0.1)',
          }}
        >
          {contentWithGloss}
        </View>
      </LinearGradient>
    </View>
  );
}