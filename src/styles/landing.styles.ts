import { Platform, StyleSheet } from 'react-native';
import type { Theme } from '@/theme';

export const makeLandingStyles = (t: Theme) =>
  StyleSheet.create({
    /* ═══════════════ Hero ═══════════════ */
    hero: {
      paddingTop: t.spacing.xl,
      paddingBottom: t.spacing.xl,
      alignItems: 'center',
      zIndex: 5,
    },
    heroPill: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      alignSelf: 'center',
      paddingHorizontal: t.spacing.md,
      paddingVertical: 6,
      borderRadius: t.radius.pill,
      borderWidth: 1,
      borderColor: t.isDark ? 'rgba(199,154,59,0.3)' : 'rgba(140,109,36,0.2)',
      backgroundColor: t.colors.primarySoft,
      marginBottom: t.spacing.lg,
    },
    sphereWrap: {
      marginBottom: t.spacing.xl,
      zIndex: 10,
    },
    brandGradient: {
      width: 64,
      height: 64,
      borderRadius: 18,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 2,
      borderColor: 'rgba(255,255,255,0.2)',
      ...Platform.select({
        ios: {
          shadowColor: '#C79A3B',
          shadowOpacity: 0.4,
          shadowRadius: 12,
          shadowOffset: { width: 0, height: 4 },
        },
        android: { elevation: 6 },
      }),
    },
    brandLetters: {
      fontSize: 26,
      fontWeight: '800',
      letterSpacing: 4,
    },
    heroTitle: {
      textAlign: 'center',
      letterSpacing: 4,
    },
    heroLine: {
      flexDirection: 'row',
      alignItems: 'center',
      marginTop: t.spacing.md,
      marginBottom: t.spacing.md,
      zIndex: 10,
    },
    heroLineLeft: { width: 44, height: 1.5, backgroundColor: t.colors.primary, opacity: 0.45, borderRadius: 1 },
    heroLineRight: { width: 44, height: 1.5, backgroundColor: t.colors.primary, opacity: 0.45, borderRadius: 1 },
    heroLineDiamond: {
      width: 12,
      height: 12,
      alignItems: 'center',
      justifyContent: 'center',
      transform: [{ rotate: '45deg' }],
      borderWidth: 1.5,
      borderColor: t.colors.primary,
      marginHorizontal: t.spacing.sm,
      opacity: 0.7,
    },
    heroLineDiamondInner: { width: 4, height: 4, backgroundColor: t.colors.primary },
    heroTagline: {
      textAlign: 'center',
      marginBottom: t.spacing.xl,
      maxWidth: 300,
      lineHeight: 23,
    },
    ctaRow: {
      width: '100%',
      gap: t.spacing.md,
      marginTop: t.spacing.sm,
      zIndex: 10,
    },

    /* ═══════════════ Secciones ═══════════════ */
    section: {
      marginTop: t.spacing.xxl + t.spacing.sm,
      zIndex: 5,
    },
    sectionKicker: {
      letterSpacing: 3,
      textTransform: 'uppercase',
      marginBottom: 4,
    },
    sectionHeaderRow: {
      marginBottom: t.spacing.md,
    },
    sectionTitle: {
      marginTop: 2,
    },
    sectionBody: {
      lineHeight: 24,
    },
    accentBar: {
      width: 44,
      height: 3.5,
      borderRadius: 2,
      backgroundColor: t.colors.primary,
      marginBottom: t.spacing.sm,
      ...Platform.select({
        ios: {
          shadowColor: '#C79A3B',
          shadowOpacity: 0.5,
          shadowRadius: 8,
          shadowOffset: { width: 0, height: 2 },
        },
        android: { elevation: 3 },
      }),
    },

    /* ═══════════════ Quiénes somos — features ═══════════════ */
    featuresRow: {
      flexDirection: 'row',
      gap: t.spacing.sm,
      marginTop: t.spacing.lg,
    },
    featureCard: {
      flex: 1,
      alignItems: 'center',
      paddingVertical: t.spacing.lg,
      paddingHorizontal: t.spacing.sm,
      borderRadius: t.radius.lg,
      backgroundColor: t.colors.surface,
      borderWidth: 1,
      borderColor: t.colors.border,
      gap: 8,
    },
    featureIconWrap: {
      width: 46,
      height: 46,
      borderRadius: 15,
      backgroundColor: t.colors.primarySoft,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
      borderColor: t.isDark ? 'rgba(199,154,59,0.22)' : 'rgba(140,109,36,0.12)',
    },
    featureTitle: { textAlign: 'center' },
    featureDesc: { textAlign: 'center', lineHeight: 16 },

    /* ═══════════════ Servicios — carrusel ═══════════════ */
    serviceCarousel: {
      marginHorizontal: -t.spacing.lg, // sangra para llegar al borde
      paddingHorizontal: t.spacing.lg,
    },
    serviceCard: {
      width: 220,
      marginRight: t.spacing.md,
      borderRadius: t.radius.lg,
      backgroundColor: t.colors.surface,
      borderWidth: 1,
      borderColor: t.colors.border,
      overflow: 'hidden',
    },
    serviceCardImg: {
      width: '100%',
      height: 150,
      backgroundColor: t.colors.surfaceAlt,
    },
    serviceCardOverlay: {
      position: 'absolute',
      left: 0,
      right: 0,
      bottom: 0,
      height: 60,
    },
    serviceCardPrice: {
      position: 'absolute',
      top: 10,
      right: 10,
      backgroundColor: 'rgba(0,0,0,0.62)',
      borderRadius: t.radius.pill,
      paddingHorizontal: 12,
      paddingVertical: 5,
      borderWidth: 1,
      borderColor: 'rgba(199,154,59,0.5)',
    },
    serviceCardBody: {
      padding: t.spacing.md,
    },
    serviceCardMeta: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
      marginTop: 5,
    },
    carouselDots: {
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
      gap: 6,
      marginTop: t.spacing.md,
    },
    carouselDot: {
      width: 6,
      height: 6,
      borderRadius: 3,
      backgroundColor: t.colors.border,
    },
    carouselDotActive: {
      width: 18,
      backgroundColor: t.colors.primary,
    },

    /* ═══════════════ Contáctanos ═══════════════ */
    contactCard: {
      marginTop: t.spacing.lg,
      padding: t.spacing.lg,
      borderRadius: t.radius.lg,
      backgroundColor: t.colors.surface,
      borderWidth: 1,
      borderColor: t.colors.border,
    },

    /* ═══════════════ Footer ═══════════════ */
    footer: {
      marginTop: t.spacing.xxxl,
      paddingTop: t.spacing.xxl,
      alignItems: 'center',
      paddingBottom: t.spacing.xl,
      zIndex: 5,
    },
    footerTopLine: {
      width: '100%',
      height: 1.5,
      marginBottom: t.spacing.xl,
      borderRadius: 1,
    },
    footerLogoWrap: {
      marginBottom: t.spacing.md,
      ...Platform.select({
        ios: {
          shadowColor: '#C79A3B',
          shadowOpacity: 0.3,
          shadowRadius: 12,
          shadowOffset: { width: 0, height: 4 },
        },
        android: { elevation: 5 },
      }),
    },
    footerLogoGradient: {
      width: 46,
      height: 46,
      borderRadius: 14,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1.5,
      borderColor: 'rgba(255,255,255,0.14)',
    },
    footerLogoText: { fontSize: 17, fontWeight: '800', letterSpacing: 3 },
    footerName: { letterSpacing: 3 },
    footerInfoRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      marginTop: 6,
    },
    socialRow: {
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
      gap: t.spacing.md,
      marginVertical: t.spacing.lg,
    },
    socialChip: {
      width: 46,
      height: 46,
      borderRadius: 23,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1.5,
      borderColor: t.isDark ? 'rgba(199,154,59,0.3)' : 'rgba(140,109,36,0.2)',
      backgroundColor: t.colors.surface,
      ...Platform.select({
        ios: {
          shadowColor: '#C79A3B',
          shadowOpacity: 0.12,
          shadowRadius: 10,
          shadowOffset: { width: 0, height: 4 },
        },
        android: { elevation: 3 },
      }),
    },
    socialChipPressed: { opacity: 0.6, transform: [{ scale: 0.9 }] },
    footerDividerRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: t.spacing.sm,
      marginBottom: t.spacing.md,
    },
    footerDividerLine: { width: 28, height: 1.5, backgroundColor: t.colors.border, borderRadius: 1, opacity: 0.6 },
    footerDividerDot: { width: 5, height: 5, borderRadius: 2.5, backgroundColor: t.colors.primary, opacity: 0.5 },
  });
