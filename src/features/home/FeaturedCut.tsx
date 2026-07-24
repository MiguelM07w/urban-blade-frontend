import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { AppText, Icon } from '@/components';
import { useTheme, useThemedStyles } from '@/theme';
import { useServiceQuote } from '@/hooks/useAppointments';
import { formatCurrency, formatDuration } from '@/lib/format';
import { makeFeaturedStyles } from '@/styles/featured.styles';
import type { Service } from '@/types';

/**
 * "Corte del mes" como pieza de portada: imagen a sangre con degradado, listón dorado,
 * sello de estrella, marco de esquinas, un brillo que barre para captar la atención, y CTA.
 */
export function FeaturedCut({ service }: { service: Service }) {
  const theme = useTheme();
  const styles = useThemedStyles(makeFeaturedStyles);
  const router = useRouter();
  const { data: q } = useServiceQuote(service._id);

  const hasDiscount = !!q && q.discount > 0;
  const finalPrice = q ? q.finalPrice : service.price;

  // Brillo diagonal que barre periódicamente.
  const [w, setW] = useState(0);
  const shimmer = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!w) return;
    shimmer.setValue(0);
    // Barrido + descanso, en bucle infinito (resetBeforeIteration vuelve a 0 cada vuelta).
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(shimmer, {
          toValue: 1,
          duration: 1500,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.delay(2200),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [w, shimmer]);

  const shimmerX = shimmer.interpolate({ inputRange: [0, 1], outputRange: [-w * 0.6, w * 1.3] });
  const shimmerOpacity = shimmer.interpolate({
    inputRange: [0, 0.15, 0.85, 1],
    outputRange: [0, 0.5, 0.5, 0],
  });

  return (
    <Animated.View style={styles.wrap}>
      <Pressable
        style={styles.press}
        onLayout={(e) => setW(e.nativeEvent.layout.width)}
        onPress={() => router.push(`/(client)/service/${service._id}`)}
      >
        {/* Fondo */}
        {service.image ? (
          <Image source={{ uri: service.image }} style={StyleSheet.absoluteFill} contentFit="cover" />
        ) : (
          <LinearGradient colors={theme.gradients.gold} style={styles.fallback}>
            <Icon name="scissors" size={72} color="rgba(255,255,255,0.35)" />
          </LinearGradient>
        )}

        {/* Degradado para legibilidad */}
        <LinearGradient
          colors={['rgba(0,0,0,0.15)', 'transparent', 'rgba(0,0,0,0.55)', 'rgba(0,0,0,0.9)']}
          locations={[0, 0.35, 0.72, 1]}
          style={styles.overlay}
          pointerEvents="none"
        />

        {/* Brillo que barre */}
        {w > 0 ? (
          <Animated.View
            pointerEvents="none"
            style={{
              position: 'absolute',
              top: -80,
              bottom: -80,
              width: Math.max(70, w * 0.34),
              opacity: shimmerOpacity,
              transform: [{ translateX: shimmerX }, { rotate: '18deg' }],
            }}
          >
            <LinearGradient
              colors={['rgba(255,255,255,0)', 'rgba(255,255,255,0.65)', 'rgba(255,255,255,0)']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={StyleSheet.absoluteFill}
            />
          </Animated.View>
        ) : null}

        {/* Marco fino */}
        <View style={styles.frame} pointerEvents="none" />

        {/* Listón */}
        <View style={styles.ribbon}>
          <LinearGradient
            colors={theme.gradients.gold}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
          <Icon name="cutTrend" size={13} color={theme.colors.onPrimary} />
          <AppText style={styles.ribbonText}>Corte del mes</AppText>
        </View>

        {/* Sello */}
        <View style={styles.seal}>
          <Icon name="star" size={20} color={theme.colors.primary} />
        </View>

        {/* Contenido */}
        <View style={styles.bottom}>
          <AppText style={styles.name} numberOfLines={2}>
            {service.name}
          </AppText>
          {service.description ? (
            <AppText variant="caption" style={styles.desc} numberOfLines={2}>
              {service.description}
            </AppText>
          ) : null}

          <View style={styles.metaRow}>
            <View style={styles.durPill}>
              <Icon name="clock" size={13} color="#fff" />
              <AppText variant="caption" color="#fff">
                {formatDuration(service.duration)}
              </AppText>
            </View>
            <View style={styles.priceGroup}>
              {hasDiscount ? (
                <AppText style={styles.priceBase}>{formatCurrency(q!.basePrice)}</AppText>
              ) : null}
              <AppText style={styles.priceFinal}>{formatCurrency(finalPrice)}</AppText>
            </View>
          </View>

          {/* CTA */}
          <Pressable
            style={styles.cta}
            onPress={() => router.push(`/(client)/(tabs)/book?serviceId=${service._id}`)}
          >
            <LinearGradient
              colors={theme.gradients.gold}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={StyleSheet.absoluteFill}
            />
            <AppText style={styles.ctaText}>Reservar este corte</AppText>
            <Icon name="arrowForward" size={17} color={theme.colors.onPrimary} />
          </Pressable>
        </View>
      </Pressable>
    </Animated.View>
  );
}
