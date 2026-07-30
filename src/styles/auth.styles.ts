import { StyleSheet } from 'react-native';
import type { Theme } from '@/theme';

export const makeAuthStyles = (t: Theme) =>
  StyleSheet.create({
    backButton: {
      flexDirection: 'row',
      alignItems: 'center',
      alignSelf: 'flex-start',
      gap: 4,
      paddingVertical: t.spacing.xs,
      paddingLeft: t.spacing.sm,
      paddingRight: t.spacing.md,
      marginTop: t.spacing.sm,
      borderRadius: 999,
      backgroundColor: t.colors.primarySoft,
      borderWidth: 1,
      borderColor: t.colors.border,
    },

    // ---------- Header / marca ----------
    header: {
      marginTop: t.spacing.xl,
      marginBottom: t.spacing.xl,
      alignItems: 'center', // todo el bloque decorativo (kicker/título/acento/subtítulo) centrado
    },
    brandMark: {
      width: 64,
      height: 64,
      borderRadius: 20,
      backgroundColor: t.colors.primarySoft,
      borderWidth: 1.5,
      borderColor: t.colors.primary,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: t.spacing.lg,
    },
    brandMonogram: {
      fontSize: 26,
      fontWeight: '800',
      // Sin letterSpacing: evita el espacio final tras la "B" que descentraba las letras.
      color: t.colors.primary,
      textAlign: 'center',
      textAlignVertical: 'center', // Android
      includeFontPadding: false, // Android: quita el padding interno de la fuente
    },
    kicker: {
      letterSpacing: 3,
      textTransform: 'uppercase',
      fontSize: 11,
    },
    headerTitle: {
      textAlign: 'center',
      marginTop: 2,
    },
    // Separador ornamental centrado: línea que se desvanece hacia afuera + un rombo
    // en medio, en vez de la barra sólida plana que había antes.
    accentRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      marginTop: t.spacing.sm,
      marginBottom: t.spacing.xs,
    },
    accentLine: {
      width: 30,
      height: 1.5,
      borderRadius: 1,
    },
    accentDot: {
      width: 5,
      height: 5,
      backgroundColor: t.colors.primary,
      transform: [{ rotate: '45deg' }],
    },
    subtitle: {
      marginTop: t.spacing.xs,
      lineHeight: 20,
      textAlign: 'center',
      maxWidth: 300,
    },

    // ---------- Formulario ----------
    form: {
      marginTop: t.spacing.sm,
      gap: t.spacing.xs, // respiro uniforme entre campos (ajusta si Input ya trae margin)
    },
    linkRight: {
      alignSelf: 'flex-end',
      paddingVertical: t.spacing.xs, // área táctil más generosa
      marginBottom: t.spacing.sm,
    },
    submitWrap: {
      marginTop: t.spacing.xs,
      // Sombra suave para que el CTA principal "flote"
      shadowColor: t.colors.primary,
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.3,
      shadowRadius: 14,
      elevation: 5,
      borderRadius: 14, // debería coincidir con el radius del Button
    },

    // ---------- Divider ----------
    divider: {
      flexDirection: 'row',
      alignItems: 'center',
      marginVertical: t.spacing.lg,
      gap: t.spacing.md,
    },
    dividerLine: {
      flex: 1,
      height: StyleSheet.hairlineWidth,
      backgroundColor: t.colors.border,
    },

    // ---------- Sección social ----------
    socialHint: {
      marginTop: t.spacing.sm,
      opacity: 0.8,
    },

    // ---------- Footer ----------
    footerRow: {
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
      alignSelf: 'center',
      marginTop: t.spacing.xl,
      gap: 6,
      paddingVertical: t.spacing.sm,
      paddingHorizontal: t.spacing.lg,
      borderRadius: 999,
      borderWidth: 1,
      borderColor: t.colors.border,
      backgroundColor: t.colors.primarySoft,
    },
  });