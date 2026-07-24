import { StyleSheet } from 'react-native';
import type { Theme } from '@/theme';

const HERO_H = 430;

export const makeFeaturedStyles = (t: Theme) =>
  StyleSheet.create({
    wrap: {
      borderRadius: t.radius.xl,
      ...t.shadow.gold,
    },
    press: {
      height: HERO_H,
      borderRadius: t.radius.xl,
      overflow: 'hidden',
      backgroundColor: t.colors.surfaceAlt,
    },
    fallback: {
      ...StyleSheet.absoluteFillObject,
      alignItems: 'center',
      justifyContent: 'center',
    },
    overlay: StyleSheet.absoluteFillObject,

    // Marco fino en el margen (identidad "pieza enmarcada", sin estorbar al contenido)
    frame: {
      position: 'absolute',
      top: 12,
      left: 12,
      right: 12,
      bottom: 12,
      borderRadius: t.radius.lg,
      borderWidth: 1,
      borderColor: t.colors.primary,
      opacity: 0.5,
    },

    // Listón "CORTE DEL MES"
    ribbon: {
      position: 'absolute',
      top: 20,
      left: 20,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      paddingHorizontal: t.spacing.md,
      paddingVertical: 6,
      borderRadius: t.radius.pill,
      overflow: 'hidden',
    },
    ribbonText: {
      color: t.colors.onPrimary,
      fontFamily: t.fonts.heading,
      fontSize: 11,
      letterSpacing: 1.2,
      textTransform: 'uppercase',
    },

    // Sello circular de estrella
    seal: {
      position: 'absolute',
      top: 18,
      right: 18,
      width: 46,
      height: 46,
      borderRadius: 23,
      borderWidth: 1.5,
      borderColor: t.colors.primary,
      backgroundColor: 'rgba(0,0,0,0.35)',
      alignItems: 'center',
      justifyContent: 'center',
    },

    // Contenido inferior
    bottom: {
      position: 'absolute',
      left: 0,
      right: 0,
      bottom: 0,
      padding: t.spacing.lg,
    },
    name: {
      color: '#fff',
      fontFamily: t.fonts.heading,
      fontSize: 27,
      lineHeight: 31,
    },
    desc: {
      color: 'rgba(255,255,255,0.85)',
      marginTop: 4,
    },
    metaRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginTop: t.spacing.md,
    },
    durPill: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
      backgroundColor: 'rgba(255,255,255,0.16)',
      borderRadius: t.radius.pill,
      paddingHorizontal: t.spacing.md,
      paddingVertical: 5,
    },
    priceGroup: {
      flexDirection: 'row',
      alignItems: 'baseline',
      gap: 6,
      marginLeft: 'auto',
    },
    priceBase: {
      color: 'rgba(255,255,255,0.7)',
      textDecorationLine: 'line-through',
      fontSize: 13,
    },
    priceFinal: {
      color: t.colors.primary,
      fontFamily: t.fonts.heading,
      fontSize: 22,
    },

    // CTA dorado
    cta: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      height: 48,
      borderRadius: t.radius.md,
      overflow: 'hidden',
      marginTop: t.spacing.md,
    },
    ctaText: {
      color: t.colors.onPrimary,
      fontFamily: t.fonts.heading,
      fontSize: 15,
    },
  });
