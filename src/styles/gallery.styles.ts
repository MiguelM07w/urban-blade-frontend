import { StyleSheet } from 'react-native';
import type { Theme } from '@/theme';

export const makeGalleryStyles = (t: Theme) =>
  StyleSheet.create({
    grid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'space-between',
    },
    cell: {
      width: '48%',
      marginBottom: t.spacing.md,
    },
    imageWrap: {
      width: '100%',
      aspectRatio: 1,
      borderRadius: t.radius.md,
      backgroundColor: t.colors.surfaceAlt,
      overflow: 'hidden',
    },
    image: {
      width: '100%',
      height: '100%',
    },
    imagePlaceholder: {
      alignItems: 'center',
      justifyContent: 'center',
    },
    caption: {
      marginTop: 6,
    },
    pager: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginTop: t.spacing.sm,
      marginBottom: t.spacing.xxl,
    },
  });
