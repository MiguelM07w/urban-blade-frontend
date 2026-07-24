import { StyleSheet } from 'react-native';
import type { Theme } from '@/theme';

export const makeBarberDetailStyles = (t: Theme) =>
  StyleSheet.create({
    // --- Encabezado centrado ---
    header: {
      alignItems: 'center',
      marginBottom: t.spacing.lg,
    },
    avatarWrap: {
      position: 'relative',
    },
    medalBadge: {
      position: 'absolute',
      right: 2,
      bottom: 2,
      width: 30,
      height: 30,
      borderRadius: 15,
      backgroundColor: t.colors.primary,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 2,
      borderColor: t.colors.background,
    },
    ratingPill: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      alignSelf: 'center',
      backgroundColor: t.colors.primarySoft,
      borderRadius: t.radius.pill,
      paddingHorizontal: t.spacing.md,
      paddingVertical: 5,
      marginTop: t.spacing.sm,
    },

    // --- Stats ---
    statsRow: {
      flexDirection: 'row',
      gap: t.spacing.md,
      marginBottom: t.spacing.md,
    },
    statCard: {
      flex: 1,
      backgroundColor: t.colors.surface,
      borderWidth: 1,
      borderColor: t.colors.border,
      borderRadius: t.radius.lg,
      paddingVertical: t.spacing.md,
      alignItems: 'center',
    },

    // --- Portafolio ---
    portfolioCell: {
      width: 150,
      height: 200,
      borderRadius: t.radius.md,
      marginRight: t.spacing.md,
      overflow: 'hidden',
      backgroundColor: t.colors.surfaceAlt,
    },
    portfolioImg: {
      width: '100%',
      height: '100%',
    },
    expandBadge: {
      position: 'absolute',
      right: 6,
      bottom: 6,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 3,
      backgroundColor: 'rgba(0,0,0,0.55)',
      borderRadius: t.radius.sm,
      paddingHorizontal: 8,
      paddingVertical: 3,
    },
    reviewPhoto: {
      width: 84,
      height: 84,
      borderRadius: t.radius.md,
      marginRight: t.spacing.sm,
      backgroundColor: t.colors.surfaceAlt,
    },
  });
