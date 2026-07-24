import { StyleSheet } from 'react-native';
import type { Theme } from '@/theme';

export const makeAdminCardStyles = (t: Theme) =>
  StyleSheet.create({
    card: {
      marginBottom: t.spacing.md,
    },
    top: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: t.spacing.md,
    },
    thumb: {
      width: 64,
      height: 64,
      borderRadius: t.radius.md,
      backgroundColor: t.colors.surfaceAlt,
    },
    thumbPlaceholder: {
      alignItems: 'center',
      justifyContent: 'center',
    },
    badges: {
      flexDirection: 'row',
      gap: t.spacing.sm,
      marginTop: 6,
      flexWrap: 'wrap',
    },
    pricePill: {
      backgroundColor: t.colors.primarySoft,
      borderRadius: t.radius.md,
      paddingHorizontal: t.spacing.md,
      paddingVertical: 5,
      alignSelf: 'flex-start',
    },
    divider: {
      height: 1,
      backgroundColor: t.colors.border,
      opacity: 0.6,
      marginVertical: t.spacing.md,
    },
    actions: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    actionBtn: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
      paddingVertical: t.spacing.xs,
    },
    vSep: {
      width: 1,
      height: 22,
      backgroundColor: t.colors.border,
    },
  });
