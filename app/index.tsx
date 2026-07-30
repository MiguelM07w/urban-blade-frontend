import React, { useEffect, useRef, useState } from 'react';
import { Animated, Linking, PanResponder, Pressable, StyleSheet, View } from 'react-native';
import { Redirect, useRouter } from 'expo-router';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, {
  Circle,
  Defs,
  Ellipse,
  LinearGradient as SvgLinear,
  RadialGradient as SvgRadial,
  Stop,
} from 'react-native-svg';
import ReAnimated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { AppText, Button, Card, Icon, Input, LandingBackground, PhoneInput, Screen, useToast } from '@/components';
import type { IconName } from '@/components';
import { useTheme, useThemedStyles } from '@/theme';
import { useServices } from '@/hooks/useCatalog';
import { useConfig } from '@/hooks/useConfig';
import { useSession } from '@/hooks/useAuth';
import { useSendContact } from '@/hooks/useContact';
import { roleHome } from '@/lib/routes';
import { formatCurrency, formatDuration } from '@/lib/format';
import { PHONE_DEFAULT_PREFIX } from '@/lib/validation';
import { SERVICE_CATEGORY_LABELS, type BarbershopConfig, type Service } from '@/types';
import { makeLandingStyles } from '@/styles/landing.styles';

/* ════════════════════════════════════════════ */
/*     ESFERA PREMIUM CON MEDALLÓN "UB"        */
/* ════════════════════════════════════════════ */

function PremiumOrb({ size, isDark }: { size: number; isDark: boolean }) {
  const rot = useSharedValue(0);
  const rot2 = useSharedValue(0);
  const t = useSharedValue(0);

  useEffect(() => {
    rot.value = withRepeat(withTiming(1, { duration: 16000, easing: Easing.linear }), -1, false);
    rot2.value = withRepeat(withTiming(1, { duration: 26000, easing: Easing.linear }), -1, false);
    t.value = withRepeat(withTiming(1, { duration: 3200, easing: Easing.inOut(Easing.quad) }), -1, true);
  }, [rot, rot2, t]);

  const floatStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: (t.value - 0.5) * 16 }, { scale: 0.99 + t.value * 0.02 }],
  }));
  const spin = useAnimatedStyle(() => ({ transform: [{ rotate: `${rot.value * 360}deg` }] }));
  const spin2 = useAnimatedStyle(() => ({ transform: [{ rotate: `${-rot2.value * 360}deg` }] }));

  const S = size;
  const box = S * 1.34;
  const C = box / 2;
  const bodyR = S * 0.32;
  const rimR = S * 0.4;
  const rim2R = S * 0.47;
  const dots = [0, 120, 240].map((deg) => {
    const a = (deg * Math.PI) / 180;
    return { x: C + Math.cos(a) * rimR, y: C + Math.sin(a) * rimR };
  });

  return (
    <ReAnimated.View style={[{ width: box, height: box, alignItems: 'center', justifyContent: 'center' }, floatStyle]}>
      {/* Halo + cuerpo de cristal + reflejos (estático) */}
      <Svg width={box} height={box} style={StyleSheet.absoluteFill}>
        <Defs>
          <SvgRadial id="pglow" cx="50%" cy="50%" r="50%">
            <Stop offset="0" stopColor="rgb(199,154,59)" stopOpacity={isDark ? 0.34 : 0.24} />
            <Stop offset="1" stopColor="rgb(199,154,59)" stopOpacity="0" />
          </SvgRadial>
          <SvgRadial id="glass" cx="38%" cy="30%" r="72%">
            <Stop offset="0" stopColor={isDark ? '#33333b' : '#ffffff'} stopOpacity="1" />
            <Stop offset="0.55" stopColor={isDark ? '#15151a' : '#efe9dc'} stopOpacity="1" />
            <Stop offset="1" stopColor={isDark ? '#0a0a0c' : '#d9d0bd'} stopOpacity="1" />
          </SvgRadial>
        </Defs>
        <Circle cx={C} cy={C} r={S * 0.62} fill="url(#pglow)" />
        <Circle cx={C} cy={C} r={bodyR} fill="url(#glass)" stroke="rgba(199,154,59,0.55)" strokeWidth={1.5} />
        {/* brillo superior */}
        <Ellipse cx={C - bodyR * 0.22} cy={C - bodyR * 0.4} rx={bodyR * 0.44} ry={bodyR * 0.24} fill="rgba(255,255,255,0.16)" />
        <Circle cx={C - bodyR * 0.3} cy={C - bodyR * 0.34} r={2.6} fill="rgba(255,255,255,0.75)" />
        {/* sombra inferior interna */}
        <Ellipse cx={C} cy={C + bodyR * 0.5} rx={bodyR * 0.7} ry={bodyR * 0.32} fill={isDark ? 'rgba(0,0,0,0.28)' : 'rgba(0,0,0,0.08)'} />
      </Svg>

      {/* Aro dorado con degradado + puntos que orbitan (gira) */}
      <ReAnimated.View style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center' }, spin]}>
        <Svg width={box} height={box}>
          <Defs>
            <SvgLinear id="rimgrad" x1="0" y1="0" x2="1" y2="0">
              <Stop offset="0" stopColor="#F4DE9A" />
              <Stop offset="0.5" stopColor="#C79A3B" />
              <Stop offset="1" stopColor="rgba(199,154,59,0.12)" />
            </SvgLinear>
          </Defs>
          <Circle cx={C} cy={C} r={rimR} stroke="url(#rimgrad)" strokeWidth={2.5} fill="none" />
          {dots.map((d, i) => (
            <Circle key={i} cx={d.x} cy={d.y} r={3.4} fill="#F4DE9A" />
          ))}
        </Svg>
      </ReAnimated.View>

      {/* Segundo aro fino punteado (gira al revés) */}
      <ReAnimated.View style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center' }, spin2]}>
        <Svg width={box} height={box}>
          <Circle cx={C} cy={C} r={rim2R} stroke="rgba(231,200,116,0.28)" strokeWidth={1} fill="none" strokeDasharray="2 7" />
        </Svg>
      </ReAnimated.View>

      {/* Medallón dorado con las letras UB, encerrado en la esfera */}
      <View style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center' }]} pointerEvents="none">
        <LinearGradient
          colors={['#F7E4A6', '#C79A3B', '#8C6D24']}
          start={{ x: 0.1, y: 0 }}
          end={{ x: 0.9, y: 1 }}
          style={{
            width: S * 0.36,
            height: S * 0.36,
            borderRadius: S * 0.18,
            alignItems: 'center',
            justifyContent: 'center',
            borderWidth: 1.5,
            borderColor: 'rgba(255,255,255,0.4)',
          }}
        >
          <AppText style={{ fontSize: S * 0.15, fontWeight: '900', letterSpacing: 1, color: '#241706' }}>UB</AppText>
        </LinearGradient>
      </View>
    </ReAnimated.View>
  );
}

/* ════════════════════════════════════════════ */
/*  CARRUSEL DE SERVICIOS — automático e infinito, */
/*  el usuario puede arrastrar para invertir el   */
/*  sentido (sin botones, solo con el dedo)       */
/* ════════════════════════════════════════════ */

// ms que tarda en recorrer un "set" completo de items — constante sin importar
// cuántos haya (la duración escala con el ancho, así la velocidad no cambia).
const MARQUEE_MS_PER_PX = 22;

function wrap01(v: number) {
  'worklet';
  return v - Math.floor(v);
}

function ServiceMarquee({
  items,
  itemWidth,
  gutter,
  renderCard,
}: {
  items: Service[];
  itemWidth: number;
  gutter: number;
  renderCard: (s: Service) => React.ReactNode;
}) {
  const setWidth = items.length * itemWidth;
  const full = setWidth * MARQUEE_MS_PER_PX;
  // Valor libre (sin acotar a [0,1]): translateX solo usa su parte fraccional
  // (wrap01), así el giro es perfectamente cíclico venga de auto-play o de un
  // arrastre del usuario, sin importar cuántas vueltas lleve acumuladas.
  const progress = useSharedValue(0);
  const dragStartProgress = useRef(0);

  // dir=1 → de derecha a izquierda (por defecto); dir=-1 → de izquierda a derecha.
  const startLoop = (dir: 1 | -1) => {
    if (setWidth <= 0) return;
    progress.value = withRepeat(
      withTiming(progress.value + dir, { duration: full, easing: Easing.linear }),
      -1,
      false,
    );
  };

  useEffect(() => {
    startLoop(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [setWidth]);

  const panResponder = useRef(
    PanResponder.create({
      // Solo reclama el gesto si es un arrastre horizontal claro — un simple toque
      // (para abrir la tarjeta) pasa de largo y llega al Pressable normalmente.
      onMoveShouldSetPanResponder: (_e, g) => Math.abs(g.dx) > 6 && Math.abs(g.dx) > Math.abs(g.dy) * 1.5,
      onPanResponderGrant: () => {
        cancelAnimation(progress);
        dragStartProgress.current = progress.value;
      },
      onPanResponderMove: (_e, g) => {
        progress.value = dragStartProgress.current - g.dx / setWidth;
      },
      // Al soltar, el carrusel sigue solo, automático e infinito, en la dirección
      // hacia la que el usuario arrastró.
      onPanResponderRelease: (_e, g) => startLoop(g.dx >= 0 ? -1 : 1),
      onPanResponderTerminate: () => startLoop(1),
    }),
  ).current;

  const style = useAnimatedStyle(() => ({
    transform: [{ translateX: -wrap01(progress.value) * setWidth }],
  }));

  return (
    <View style={{ overflow: 'hidden', marginHorizontal: -gutter }} {...panResponder.panHandlers}>
      <ReAnimated.View style={[{ flexDirection: 'row', paddingLeft: gutter }, style]}>
        {items.map((s) => (
          <React.Fragment key={s._id}>{renderCard(s)}</React.Fragment>
        ))}
        {items.map((s) => (
          <React.Fragment key={`dup-${s._id}`}>{renderCard(s)}</React.Fragment>
        ))}
      </ReAnimated.View>
    </View>
  );
}

/* ════════════════════════════════════════════ */
/*               SOCIAL HELPERS                */
/* ════════════════════════════════════════════ */

const SOCIAL_ICONS: Record<string, { icon: IconName; label: string }> = {
  instagram: { icon: 'instagram', label: 'Instagram' },
  facebook: { icon: 'facebook', label: 'Facebook' },
  tiktok: { icon: 'tiktok', label: 'TikTok' },
  whatsapp: { icon: 'whatsapp', label: 'WhatsApp' },
  youtube: { icon: 'youtube', label: 'YouTube' },
  x: { icon: 'x', label: 'X' },
};

const SOCIAL_BRAND: Record<string, string> = {
  instagram: '#E1306C',
  facebook: '#1877F2',
  whatsapp: '#25D366',
  youtube: '#FF0000',
  tiktok: '#111318',
  x: '#111318',
};

function socialEntries(social?: BarbershopConfig['socialMedia']) {
  if (!social) return [] as Array<{ key: string; icon: IconName; label: string; url: string }>;
  return Object.entries(social)
    .filter(([, url]) => !!url)
    .map(([key, url]) => ({
      key,
      icon: SOCIAL_ICONS[key]?.icon ?? ('share' as IconName),
      label: SOCIAL_ICONS[key]?.label ?? key,
      url: url as string,
    }));
}

const FEATURES: Array<{ icon: IconName; title: string; desc: string }> = [
  { icon: 'razor', title: 'Barberos expertos', desc: 'Manos con oficio y estilo.' },
  { icon: 'calendar', title: 'Reserva sin filas', desc: 'Agenda en segundos.' },
  { icon: 'sparkles', title: 'Estilo con IA', desc: 'Tu corte ideal, sugerido.' },
];

// Ancho de cada tarjeta del carrusel de servicios (estilo "corte del mes").
const POSTER_CARD_WIDTH = 250;

/* ════════════════════════════════════════════ */
/*              LANDING SCREEN                 */
/* ════════════════════════════════════════════ */

export default function LandingScreen() {
  // ⚠️ Guardia de auth con UN SOLO hook. Todo lo animado vive en LandingContent (sin returns
  // condicionales), así el número de hooks nunca cambia entre renders.
  const { isAuthenticated, user } = useSession();
  if (isAuthenticated) {
    return <Redirect href={roleHome(user?.role) as never} />;
  }
  return <LandingContent />;
}

function LandingContent() {
  const theme = useTheme();
  const styles = useThemedStyles(makeLandingStyles);
  const router = useRouter();
  const toast = useToast();
  const services = useServices();
  const config = useConfig();
  const contact = useSendContact();

  const socials = socialEntries(config.data?.socialMedia);
  // Solo servicios CON imagen (los que el admin sube desde el módulo de servicios).
  const withImage = (services.data ?? []).filter((s) => !!s.image);

  // Formulario contáctanos
  const [cName, setCName] = useState('');
  const [cEmail, setCEmail] = useState('');
  const [cPhone, setCPhone] = useState('');
  const [cMessage, setCMessage] = useState('');

  /* ── Animaciones del hero ── */
  const sphereFade = useRef(new Animated.Value(0)).current;
  const sphereScale = useRef(new Animated.Value(0.4)).current;
  const titleSlide = useRef(new Animated.Value(35)).current;
  const titleFade = useRef(new Animated.Value(0)).current;
  const lineWidth = useRef(new Animated.Value(0)).current;
  const taglineFade = useRef(new Animated.Value(0)).current;
  const ctaSlide = useRef(new Animated.Value(25)).current;
  const ctaFade = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(sphereScale, { toValue: 1, tension: 40, friction: 5, useNativeDriver: true }),
      Animated.timing(sphereFade, { toValue: 1, duration: 700, useNativeDriver: true }),
    ]).start();
    Animated.parallel([
      Animated.spring(titleSlide, { toValue: 0, delay: 400, tension: 50, friction: 8, useNativeDriver: true }),
      Animated.timing(titleFade, { toValue: 1, duration: 550, delay: 400, useNativeDriver: true }),
    ]).start();
    Animated.spring(lineWidth, { toValue: 1, delay: 650, tension: 40, friction: 7, useNativeDriver: true }).start();
    Animated.timing(taglineFade, { toValue: 1, duration: 500, delay: 750, useNativeDriver: true }).start();
    Animated.parallel([
      Animated.spring(ctaSlide, { toValue: 0, delay: 900, tension: 50, friction: 8, useNativeDriver: true }),
      Animated.timing(ctaFade, { toValue: 1, duration: 500, delay: 900, useNativeDriver: true }),
    ]).start();
  }, []);

  const onSendContact = async () => {
    if (!cName.trim()) return toast.show({ message: 'Ingresa tu nombre.' });
    if (!/^\S+@\S+\.\S+$/.test(cEmail.trim())) return toast.show({ message: 'Ingresa un correo válido.' });
    if (cMessage.trim().length < 5) return toast.show({ message: 'Cuéntanos un poco más en tu mensaje.' });
    try {
      const digits = cPhone.trim();
      await contact.mutateAsync({
        name: cName.trim(),
        email: cEmail.trim().toLowerCase(),
        message: cMessage.trim(),
        ...(digits ? { phone: `${PHONE_DEFAULT_PREFIX}${digits}` } : {}),
      });
      toast.showSuccess('¡Mensaje enviado! Te contactaremos pronto.');
      setCName('');
      setCEmail('');
      setCPhone('');
      setCMessage('');
    } catch (e) {
      toast.showError(e);
    }
  };

  // Tarjeta de servicio con el mismo lenguaje "pieza enmarcada" del corte del mes
  // (imagen a sangre, degradado, listón, marco de esquinas) — sin CTA de reservar,
  // ya que aquí el usuario todavía no tiene cuenta: toca la imagen y va a iniciar sesión.
  const renderServiceCard = (s: Service) => (
    <Pressable key={s._id} style={styles.posterCard} onPress={() => router.push('/(auth)/login')}>
      <Image source={{ uri: s.image }} style={StyleSheet.absoluteFill} contentFit="cover" />
      <LinearGradient
        colors={['rgba(0,0,0,0.1)', 'transparent', 'rgba(0,0,0,0.55)', 'rgba(0,0,0,0.92)']}
        locations={[0, 0.35, 0.72, 1]}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />
      <View style={styles.posterFrame} pointerEvents="none" />

      <View style={styles.posterRibbon}>
        <LinearGradient colors={theme.gradients.gold} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
        <Icon name="cutTrend" size={11} color={theme.colors.onPrimary} />
        <AppText style={styles.posterRibbonText}>{SERVICE_CATEGORY_LABELS[s.category]}</AppText>
      </View>

      <View style={styles.posterPricePill}>
        <AppText variant="caption" weight="bold" color="#fff">
          {formatCurrency(s.price)}
        </AppText>
      </View>

      <View style={styles.posterBottom}>
        <AppText style={styles.posterName} numberOfLines={2}>
          {s.name}
        </AppText>
        <View style={styles.posterMetaRow}>
          <View style={styles.posterDurPill}>
            <Icon name="clock" size={12} color="#fff" />
            <AppText variant="caption" color="#fff">
              {formatDuration(s.duration)}
            </AppText>
          </View>
        </View>
      </View>
    </Pressable>
  );

  return (
    <Screen scroll edges={['top']} keyboardAvoiding backgroundNode={<LandingBackground />}>
      {/* ══════════════ Hero ══════════════ */}
      <View style={styles.hero}>
        <Animated.View style={[styles.sphereWrap, { opacity: sphereFade, transform: [{ scale: sphereScale }] }]}>
          <PremiumOrb size={150} isDark={theme.isDark} />
        </Animated.View>

        <Animated.View style={{ opacity: titleFade, transform: [{ translateY: titleSlide }], zIndex: 10 }}>
          <AppText variant="display" style={styles.heroTitle} transform="uppercase">
            Urban Blade
          </AppText>
        </Animated.View>

        <Animated.View style={[styles.heroLine, { opacity: titleFade, transform: [{ scaleX: lineWidth }] }]}>
          <View style={styles.heroLineLeft} />
          <View style={styles.heroLineDiamond}>
            <View style={styles.heroLineDiamondInner} />
          </View>
          <View style={styles.heroLineRight} />
        </Animated.View>

        <Animated.View style={{ opacity: taglineFade, zIndex: 10 }}>
          <AppText variant="body" muted style={styles.heroTagline}>
            Barbería moderna. Cortes de precisión, estilo urbano y reserva sin filas.
          </AppText>
        </Animated.View>

        <Animated.View style={[styles.ctaRow, { opacity: ctaFade, transform: [{ translateY: ctaSlide }] }]}>
          <Button title="Crear cuenta" icon="person" onPress={() => router.push('/(auth)/register')} />
          <Button title="Iniciar sesión" icon="login" variant="ghost" onPress={() => router.push('/(auth)/login')} />
        </Animated.View>
      </View>

      {/* ══════════════ Quiénes somos ══════════════ */}
      <View style={styles.section}>
        <AppText variant="caption" color={theme.colors.primary} weight="semibold" style={styles.sectionKicker}>
          La casa
        </AppText>
        <View style={styles.accentBar} />
        <AppText variant="title" style={styles.sectionTitle}>
          Quiénes somos
        </AppText>
        <AppText variant="body" muted style={[styles.sectionBody, { marginTop: theme.spacing.md }]}>
          En Urban Blade unimos la tradición de la barbería clásica con un enfoque moderno. Cada barbero
          cuida el detalle para que salgas con la mejor versión de tu estilo: reserva tu cita, elige a tu
          barbero y descubre el corte ideal para tu rostro con nuestro recomendador con IA.
        </AppText>

        <View style={styles.featuresRow}>
          {FEATURES.map((f) => (
            <View key={f.title} style={styles.featureCard}>
              <View style={styles.featureIconWrap}>
                <Icon name={f.icon} size={22} color={theme.colors.primary} />
              </View>
              <AppText variant="caption" weight="semibold" style={styles.featureTitle}>
                {f.title}
              </AppText>
              <AppText variant="caption" muted style={styles.featureDesc}>
                {f.desc}
              </AppText>
            </View>
          ))}
        </View>
      </View>

      {/* ══════════════ Servicios (carrusel automático, solo con imagen) ══════════════ */}
      <View style={styles.section}>
        <AppText variant="caption" color={theme.colors.primary} weight="semibold" style={styles.sectionKicker}>
          Nuestro trabajo
        </AppText>
        <View style={styles.accentBar} />
        <AppText variant="title" style={styles.sectionTitle}>
          Servicios
        </AppText>

        {services.isLoading ? (
          <AppText variant="body" muted style={{ marginTop: theme.spacing.md }}>
            Cargando servicios…
          </AppText>
        ) : withImage.length === 0 ? (
          <AppText variant="body" muted style={{ marginTop: theme.spacing.md }}>
            Pronto publicaremos nuestros cortes destacados.
          </AppText>
        ) : (
          <View style={{ marginTop: theme.spacing.lg }}>
            <ServiceMarquee
              items={withImage}
              itemWidth={POSTER_CARD_WIDTH + theme.spacing.md}
              gutter={theme.spacing.lg}
              renderCard={renderServiceCard}
            />
          </View>
        )}
      </View>

      {/* ══════════════ Contáctanos ══════════════ */}
      <View style={styles.section}>
        <AppText variant="caption" color={theme.colors.primary} weight="semibold" style={styles.sectionKicker}>
          Hablemos
        </AppText>
        <View style={styles.accentBar} />
        <AppText variant="title" style={styles.sectionTitle}>
          Contáctanos
        </AppText>
        <AppText variant="body" muted style={[styles.sectionBody, { marginTop: theme.spacing.md }]}>
          ¿Dudas, ideas o quieres reservar un evento? Escríbenos y te respondemos.
        </AppText>

        <Card style={styles.contactCard}>
          <Input label="Nombre" leftIcon="person" value={cName} onChangeText={setCName} autoCapitalize="words" placeholder="Tu nombre" />
          <Input label="Correo" leftIcon="mail" value={cEmail} onChangeText={setCEmail} keyboardType="email-address" placeholder="tucorreo@ejemplo.com" />
          <PhoneInput label="Teléfono (opcional)" value={cPhone} onChangeText={setCPhone} />
          <Input
            label="Mensaje"
            value={cMessage}
            onChangeText={setCMessage}
            placeholder="¿En qué te ayudamos?"
            multiline
            style={{ height: 96, textAlignVertical: 'top' }}
          />
          <Button title="Enviar mensaje" icon="send" onPress={onSendContact} loading={contact.isPending} style={{ marginTop: theme.spacing.sm }} />
        </Card>
      </View>

      {/* ══════════════ Footer ══════════════ */}
      <View style={styles.footer}>
        <LinearGradient
          colors={['transparent', theme.colors.primary, 'transparent']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[styles.footerTopLine, { opacity: 0.5 }]}
        />

        <View style={styles.footerLogoWrap}>
          <LinearGradient colors={theme.gradients.gold} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.footerLogoGradient}>
            <AppText style={styles.footerLogoText} color="#fff">
              UB
            </AppText>
          </LinearGradient>
        </View>

        <AppText variant="subtitle" transform="uppercase" style={styles.footerName}>
          {config.data?.name ?? 'Urban Blade'}
        </AppText>

        {config.data?.address ? (
          <View style={styles.footerInfoRow}>
            <Icon name="location" size={14} color={theme.colors.textMuted} />
            <AppText variant="caption" muted>
              {config.data.address}
            </AppText>
          </View>
        ) : null}

        {config.data?.phone ? (
          <View style={styles.footerInfoRow}>
            <Icon name="phone" size={14} color={theme.colors.textMuted} />
            <AppText variant="caption" muted>
              {config.data.phone}
            </AppText>
          </View>
        ) : null}

        <View style={styles.socialRow}>
          {socials.length === 0 ? (
            <AppText variant="caption" muted>
              Síguenos pronto en redes.
            </AppText>
          ) : (
            socials.map((s) => (
              <Pressable
                key={s.key}
                accessibilityRole="button"
                accessibilityLabel={s.label}
                style={({ pressed }) => [
                  styles.socialChip,
                  { backgroundColor: SOCIAL_BRAND[s.key] ?? theme.colors.primary, borderColor: 'rgba(255,255,255,0.18)' },
                  pressed && styles.socialChipPressed,
                ]}
                onPress={() => Linking.openURL(s.url)}
              >
                <Icon name={s.icon} size={22} color="#fff" />
              </Pressable>
            ))
          )}
        </View>

        <View style={styles.footerDividerRow}>
          <View style={styles.footerDividerLine} />
          <View style={styles.footerDividerDot} />
          <View style={styles.footerDividerLine} />
        </View>

        <AppText variant="caption" muted>
          © {new Date().getFullYear()} Urban Blade
        </AppText>
      </View>
    </Screen>
  );
}
