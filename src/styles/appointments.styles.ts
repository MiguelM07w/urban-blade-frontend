import { StyleSheet } from 'react-native';
import type { Theme } from '@/theme';

export const makeAppointmentsStyles = (t: Theme) =>
  StyleSheet.create({
    tabs: {
      flexDirection: 'row',
      backgroundColor: t.colors.surfaceAlt,
      borderRadius: t.radius.md,
      padding: 4,
      marginBottom: t.spacing.lg,
    },
    tab: {
      flex: 1,
      paddingVertical: t.spacing.sm,
      borderRadius: t.radius.sm,
      alignItems: 'center',
    },
    tabActive: {
      backgroundColor: t.colors.surface,
    },
    cardHead: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      marginBottom: t.spacing.sm,
    },
    metaRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: t.spacing.sm,
      marginTop: 2,
    },
    actions: {
      flexDirection: 'row',
      gap: t.spacing.sm,
      marginTop: t.spacing.md,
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
      maxHeight: '80%',
    },
    dateChip: {
      width: 62,
      paddingVertical: t.spacing.md,
      borderRadius: t.radius.md,
      borderWidth: 1.5,
      borderColor: t.colors.border,
      backgroundColor: t.colors.surface,
      alignItems: 'center',
      marginRight: t.spacing.sm,
    },
    selected: {
      borderColor: t.colors.primary,
      backgroundColor: t.colors.primarySoft,
    },
    slot: {
      paddingVertical: t.spacing.sm,
      paddingHorizontal: t.spacing.lg,
      borderRadius: t.radius.md,
      borderWidth: 1.5,
      borderColor: t.colors.border,
      margin: t.spacing.xs,
    },
    slotGrid: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -t.spacing.xs },
  });
