import { StyleSheet } from 'react-native';
import type { Theme } from '@/theme';

export const makeEngagementStyles = (t: Theme) =>
  StyleSheet.create({
    hero: {
      alignItems: 'center',
      padding: t.spacing.xl,
      borderRadius: t.radius.lg,
      backgroundColor: t.colors.surface,
      borderWidth: 1,
      borderColor: t.colors.border,
      marginBottom: t.spacing.lg,
    },
    bigNumber: {
      fontSize: 48,
      color: t.colors.primary,
    },
    progressTrack: {
      height: 10,
      borderRadius: 5,
      backgroundColor: t.colors.surfaceAlt,
      overflow: 'hidden',
      marginTop: t.spacing.md,
    },
    progressFill: {
      height: '100%',
      borderRadius: 5,
      backgroundColor: t.colors.primary,
    },
    referralBox: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: t.spacing.lg,
      borderRadius: t.radius.md,
      borderWidth: 1.5,
      borderStyle: 'dashed',
      borderColor: t.colors.primary,
      backgroundColor: t.colors.primarySoft,
    },
    historyRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingVertical: t.spacing.md,
      borderBottomWidth: 1,
      borderBottomColor: t.colors.border,
    },
    linkBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: t.spacing.lg,
      borderRadius: t.radius.md,
      backgroundColor: t.colors.surface,
      borderWidth: 1,
      borderColor: t.colors.border,
      marginBottom: t.spacing.md,
    },
    tipRow: {
      flexDirection: 'row',
      gap: t.spacing.sm,
      marginBottom: t.spacing.sm,
    },
  });
