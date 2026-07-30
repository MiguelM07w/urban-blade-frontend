import { Platform, StyleSheet } from 'react-native';
import type { Theme } from '@/theme';

export const makeStoreStyles = (t: Theme) =>
  StyleSheet.create({
    // --- Encabezado ---
    heroRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: t.spacing.md,
      marginBottom: t.spacing.lg,
    },
    heroIcon: {
      width: 54,
      height: 54,
      borderRadius: 18,
      backgroundColor: t.colors.primarySoft,
      alignItems: 'center',
      justifyContent: 'center',
    },
    cartBtn: {
      width: 46,
      height: 46,
      borderRadius: 15,
      backgroundColor: t.colors.primarySoft,
      alignItems: 'center',
      justifyContent: 'center',
    },
    cartBadge: {
      position: 'absolute',
      top: -4,
      right: -4,
      minWidth: 20,
      height: 20,
      paddingHorizontal: 5,
      borderRadius: 10,
      backgroundColor: t.colors.primary,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 2,
      borderColor: t.colors.background,
    },

    // --- Grid 2 columnas ---
    grid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'space-between',
    },
    cell: {
      width: '48%',
      marginBottom: t.spacing.md,
      borderRadius: t.radius.lg,
      borderWidth: 1,
      // Tinte dorado en vez de un borde gris plano — combina con el degradado de
      // fondo (theme.gradients.hero, puesto en el JSX) y la sombra tenue de abajo.
      borderColor: t.isDark ? 'rgba(199,154,59,0.22)' : 'rgba(199,154,59,0.3)',
      overflow: 'hidden',
      ...Platform.select({
        ios: { shadowColor: '#C79A3B', shadowOpacity: 0.16, shadowRadius: 12, shadowOffset: { width: 0, height: 6 } },
        android: { elevation: 4 },
      }),
    },
    imageWrap: {
      width: '100%',
      aspectRatio: 1,
      backgroundColor: t.colors.surfaceAlt,
      alignItems: 'center',
      justifyContent: 'center',
    },
    image: {
      width: '100%',
      height: '100%',
    },
    imgOverlay: {
      position: 'absolute',
      left: 0,
      right: 0,
      bottom: 0,
      height: '55%',
    },
    catFloat: {
      position: 'absolute',
      bottom: 8,
      left: 8,
      backgroundColor: 'rgba(15,15,17,0.6)',
      borderRadius: t.radius.pill,
      paddingHorizontal: 10,
      paddingVertical: 3,
    },
    stockDot: {
      position: 'absolute',
      top: 8,
      right: 8,
      width: 12,
      height: 12,
      borderRadius: 6,
      borderWidth: 2,
      borderColor: '#fff',
    },
    cardBody: {
      padding: t.spacing.md,
    },
    cardBodySheen: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      height: 28,
    },
    brandText: {
      textTransform: 'uppercase',
      letterSpacing: 0.6,
      marginBottom: 1,
    },
    priceRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginTop: t.spacing.sm,
    },
    goCircle: {
      width: 28,
      height: 28,
      borderRadius: 14,
      backgroundColor: t.colors.primarySoft,
      alignItems: 'center',
      justifyContent: 'center',
    },

    // --- Detalle ---
    heroImage: {
      width: '100%',
      aspectRatio: 1,
      borderRadius: t.radius.xl,
      backgroundColor: t.colors.surfaceAlt,
      alignItems: 'center',
      justifyContent: 'center',
      overflow: 'hidden',
      ...Platform.select({
        ios: { shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 16, shadowOffset: { width: 0, height: 8 } },
        android: { elevation: 5 },
      }),
    },
    detailHeader: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      justifyContent: 'space-between',
      gap: t.spacing.md,
      marginTop: t.spacing.lg,
    },
    pricePill: {
      backgroundColor: t.colors.primarySoft,
      borderRadius: t.radius.md,
      paddingHorizontal: t.spacing.md,
      paddingVertical: 6,
    },
    badgeRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: t.spacing.sm,
      marginTop: t.spacing.sm,
    },
    infoCard: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: t.spacing.sm,
      backgroundColor: t.colors.surfaceAlt,
      borderRadius: t.radius.md,
      padding: t.spacing.md,
      marginTop: t.spacing.lg,
    },
    section: {
      marginTop: t.spacing.lg,
    },
  });
