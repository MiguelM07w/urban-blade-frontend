import { Platform, StyleSheet } from 'react-native';
import type { Theme } from '@/theme';

export const makeQueueStyles = (t: Theme) =>
  StyleSheet.create({
    // --- Tarjeta de estado (cliente: "estás en la fila") ---
    statusCard: {
      borderRadius: t.radius.xl,
      padding: t.spacing.lg,
      overflow: 'hidden',
      borderWidth: 1.25,
      borderColor: t.colors.border,
      ...Platform.select({
        ios: { shadowColor: t.colors.primary, shadowOpacity: 0.18, shadowRadius: 18, shadowOffset: { width: 0, height: 8 } },
        android: { elevation: 8 },
      }),
    },
    statusGlow: {
      position: 'absolute',
      top: -40,
      right: -30,
      width: 150,
      height: 150,
      borderRadius: 75,
      backgroundColor: t.colors.primarySoft,
      opacity: 0.25,
    },
    posBig: {
      fontSize: 64,
      lineHeight: 68,
      fontFamily: t.fonts.heading,
      color: t.colors.primary,
    },
    metaRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      marginTop: 2,
    },
    divider: {
      height: 1,
      backgroundColor: t.colors.border,
      marginVertical: t.spacing.md,
      opacity: 0.6,
    },
    // Estado "es tu turno" (llamado): banner destacado.
    calledBanner: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: t.spacing.sm,
      backgroundColor: t.colors.primary,
      borderRadius: t.radius.md,
      paddingHorizontal: t.spacing.md,
      paddingVertical: t.spacing.md,
    },
    // Banner "turno perdido" (expirado).
    lostBanner: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: t.spacing.sm,
      backgroundColor: t.colors.surfaceAlt,
      borderRadius: t.radius.md,
      borderWidth: 1,
      borderColor: t.colors.warning,
      paddingHorizontal: t.spacing.md,
      paddingVertical: t.spacing.md,
      marginBottom: t.spacing.md,
    },

    // --- Selección (servicio / barbero) ---
    sectionLabel: {
      marginBottom: t.spacing.sm,
      marginTop: t.spacing.lg,
    },
    option: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: t.spacing.md,
      padding: t.spacing.md,
      borderRadius: t.radius.md,
      borderWidth: 1.5,
      borderColor: t.colors.border,
      backgroundColor: t.colors.surface,
      marginBottom: t.spacing.sm,
    },
    optionSelected: {
      borderColor: t.colors.primary,
      backgroundColor: t.colors.primarySoft,
    },
    optionMeta: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      marginTop: 2,
    },
    radioDot: {
      width: 20,
      height: 20,
      borderRadius: 10,
      borderWidth: 2,
      borderColor: t.colors.border,
      alignItems: 'center',
      justifyContent: 'center',
    },
    radioDotOn: {
      borderColor: t.colors.primary,
    },
    radioDotInner: {
      width: 10,
      height: 10,
      borderRadius: 5,
      backgroundColor: t.colors.primary,
    },

    // --- Panel del staff (lista de la fila) ---
    queueRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: t.spacing.md,
      paddingVertical: t.spacing.sm,
    },
    posBadge: {
      width: 36,
      height: 36,
      borderRadius: 18,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: t.colors.primarySoft,
    },
    posBadgeCalled: {
      backgroundColor: t.colors.primary,
    },
    rowActions: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: t.spacing.sm,
      marginTop: t.spacing.xs,
      marginBottom: t.spacing.xs,
    },
    rowSep: {
      height: 1,
      backgroundColor: t.colors.border,
      opacity: 0.5,
    },
    guestTag: {
      alignSelf: 'flex-start',
      backgroundColor: t.colors.surfaceAlt,
      borderRadius: t.radius.sm,
      paddingHorizontal: 8,
      paddingVertical: 2,
      marginTop: 2,
    },
    // Formulario "agregar walk-in" del staff.
    formCard: {
      gap: t.spacing.sm,
    },
    formHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: t.spacing.md,
    },
    formIcon: {
      width: 42,
      height: 42,
      borderRadius: 14,
      backgroundColor: t.colors.primarySoft,
      alignItems: 'center',
      justifyContent: 'center',
    },
    formDivider: {
      height: 1,
      backgroundColor: t.colors.border,
      opacity: 0.6,
      marginVertical: t.spacing.md,
    },

    // --- Decoración de la tarjeta de estado (cliente) ---
    heroFrame: {
      position: 'absolute',
      top: 10,
      left: 10,
      right: 10,
      bottom: 10,
      borderRadius: t.radius.lg,
      borderWidth: 1,
      borderColor: t.colors.primarySoft,
      opacity: 0.5,
    },
    heroLine: {
      position: 'absolute',
      left: t.spacing.lg,
      right: t.spacing.lg,
      bottom: 0,
      height: 4,
      borderTopLeftRadius: 999,
      borderTopRightRadius: 999,
      backgroundColor: t.colors.primary,
      opacity: 0.9,
    },
    // Anillo circular alrededor del número de posición.
    ring: {
      width: 108,
      height: 108,
      borderRadius: 54,
      borderWidth: 3,
      borderColor: t.colors.primary,
      alignItems: 'center',
      justifyContent: 'center',
      alignSelf: 'center',
      backgroundColor: t.colors.surface,
      ...Platform.select({
        ios: { shadowColor: t.colors.primary, shadowOpacity: 0.3, shadowRadius: 14, shadowOffset: { width: 0, height: 6 } },
        android: { elevation: 6 },
      }),
    },
    ringLabel: {
      textTransform: 'uppercase',
      letterSpacing: 1,
    },
    statusPill: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      alignSelf: 'center',
      backgroundColor: t.colors.primarySoft,
      paddingHorizontal: t.spacing.md,
      paddingVertical: 6,
      borderRadius: t.radius.pill,
      marginTop: t.spacing.md,
    },

    // --- Intro del estado "unirse" (cliente) ---
    introRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: t.spacing.md,
      marginBottom: t.spacing.lg,
    },
    introIcon: {
      width: 54,
      height: 54,
      borderRadius: 18,
      backgroundColor: t.colors.primarySoft,
      alignItems: 'center',
      justifyContent: 'center',
    },
    // Tarjeta "cómo funciona" con pasos numerados.
    stepsCard: {
      gap: t.spacing.md,
    },
    stepRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: t.spacing.md,
    },
    stepNum: {
      width: 30,
      height: 30,
      borderRadius: 15,
      backgroundColor: t.colors.primary,
      alignItems: 'center',
      justifyContent: 'center',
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
  });
