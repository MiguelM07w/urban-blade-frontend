import { StyleSheet } from 'react-native';
import type { Theme } from '@/theme';

export const makeHomeStyles = (t: Theme) =>
  StyleSheet.create({
    content: {
      padding: t.spacing.lg,
    },
    quickRow: {
      flexDirection: 'row',
      gap: t.spacing.sm,
    },
    quickAction: {
      flex: 1,
      alignItems: 'center',
      paddingVertical: t.spacing.lg,
      borderRadius: t.radius.lg,
      backgroundColor: t.colors.surface,
      borderWidth: 1,
      borderColor: t.colors.border,
      gap: t.spacing.sm,
    },
    quickIconWrap: {
      width: 44,
      height: 44,
      borderRadius: 14,
      backgroundColor: t.colors.primarySoft,
      alignItems: 'center',
      justifyContent: 'center',
    },
    section: {
      marginTop: t.spacing.xl,
    },
    botdRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: t.spacing.md,
    },
    ratingRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      marginTop: 4,
    },
    botdMedal: {
      position: 'absolute',
      right: -2,
      bottom: -2,
      width: 26,
      height: 26,
      borderRadius: 13,
      backgroundColor: t.colors.primary,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 2,
      borderColor: t.colors.surface,
    },
    botdChevron: {
      width: 32,
      height: 32,
      borderRadius: 16,
      backgroundColor: t.colors.primarySoft,
      alignItems: 'center',
      justifyContent: 'center',
    },
    featuredCard: {
      width: 210,
      marginRight: t.spacing.md,
    },
    featuredImage: {
      width: '100%',
      height: 120,
      borderRadius: t.radius.md,
      backgroundColor: t.colors.surfaceAlt,
      marginBottom: t.spacing.sm,
    },
    promoImage: {
      width: '100%',
      height: 150,
      borderRadius: t.radius.md,
      backgroundColor: t.colors.surfaceAlt,
      marginBottom: t.spacing.sm,
    },
  });