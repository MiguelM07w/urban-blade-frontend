import { StyleSheet } from 'react-native';
import type { Theme } from '@/theme';

export const makeChatStyles = (t: Theme) =>
  StyleSheet.create({
    convRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: t.spacing.md,
      paddingVertical: t.spacing.md,
      borderBottomWidth: 1,
      borderBottomColor: t.colors.border,
    },
    threadContainer: {
      flex: 1,
      backgroundColor: t.colors.background,
    },
    bgLogo: {
      position: 'absolute',
      alignSelf: 'center',
      top: '30%',
      width: '86%',
      height: 170,
      opacity: t.isDark ? 0.16 : 0.12,
    },
    messagesContent: {
      padding: t.spacing.lg,
      gap: t.spacing.sm,
    },
    bubble: {
      maxWidth: '82%',
      paddingHorizontal: t.spacing.md,
      paddingVertical: t.spacing.sm,
      borderRadius: t.radius.lg,
    },
    bubbleMine: {
      alignSelf: 'flex-end',
      backgroundColor: t.colors.primary,
      borderBottomRightRadius: 4,
    },
    bubbleTheirs: {
      alignSelf: 'flex-start',
      backgroundColor: t.colors.surfaceAlt,
      borderBottomLeftRadius: 4,
    },
    inputBar: {
      position: 'absolute',
      left: 0,
      right: 0,
      flexDirection: 'row',
      alignItems: 'center',
      gap: t.spacing.sm,
      padding: t.spacing.md,
      borderTopWidth: 1,
      borderTopColor: t.colors.border,
      backgroundColor: t.colors.surface,
    },
    textInput: {
      flex: 1,
      minHeight: 44,
      maxHeight: 120,
      borderRadius: t.radius.lg,
      borderWidth: 1.5,
      borderColor: t.colors.border,
      backgroundColor: t.colors.background,
      paddingHorizontal: t.spacing.md,
      paddingVertical: t.spacing.sm,
    },
    sendBtn: {
      width: 44,
      height: 44,
      borderRadius: 22,
      backgroundColor: t.colors.primary,
      alignItems: 'center',
      justifyContent: 'center',
    },
    liveDot: {
      width: 8,
      height: 8,
      borderRadius: 4,
    },
  });
