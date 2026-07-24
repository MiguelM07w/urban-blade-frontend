import { StyleSheet } from 'react-native';
import type { Theme } from '@/theme';

export const makeAiStyles = (t: Theme) =>
  StyleSheet.create({
    selfieWrap: {
      alignItems: 'center',
      marginBottom: t.spacing.xl,
    },
    selfieCircle: {
      width: 120,
      height: 120,
      borderRadius: 60,
      backgroundColor: t.colors.surface,
      borderWidth: 2,
      borderStyle: 'dashed',
      borderColor: t.colors.primary,
      alignItems: 'center',
      justifyContent: 'center',
      overflow: 'hidden',
    },
    selfieActions: {
      flexDirection: 'row',
      gap: t.spacing.sm,
      marginTop: t.spacing.md,
    },
    pill: {
      paddingHorizontal: t.spacing.lg,
      paddingVertical: t.spacing.sm,
      borderRadius: t.radius.pill,
      borderWidth: 1.5,
      borderColor: t.colors.border,
      marginRight: t.spacing.sm,
      marginBottom: t.spacing.sm,
    },
    pillActive: {
      borderColor: t.colors.primary,
      backgroundColor: t.colors.primarySoft,
    },
    resultImage: {
      width: '100%',
      height: 180,
      borderRadius: t.radius.md,
      backgroundColor: t.colors.surfaceAlt,
      marginBottom: t.spacing.sm,
    },
    resultActions: {
      flexDirection: 'row',
      gap: t.spacing.sm,
      marginTop: t.spacing.md,
    },
    infoBanner: {
      padding: t.spacing.md,
      borderRadius: t.radius.md,
      backgroundColor: t.colors.primarySoft,
      marginBottom: t.spacing.lg,
    },
    modalBackdrop: {
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.5)',
      justifyContent: 'flex-end',
    },
    modalSheet: {
      backgroundColor: t.colors.surface,
      borderTopLeftRadius: t.radius.xl,
      borderTopRightRadius: t.radius.xl,
      padding: t.spacing.xl,
      maxHeight: '75%',
    },
    barberRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: t.spacing.md,
      paddingVertical: t.spacing.md,
      borderBottomWidth: 1,
      borderBottomColor: t.colors.border,
    },
  });
