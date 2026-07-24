import { StyleSheet } from 'react-native';
import type { Theme } from '@/theme';

export const makeGalleryStyles = (t: Theme) =>
  StyleSheet.create({
    filters: {
      gap: t.spacing.md,
      marginBottom: t.spacing.lg,
    },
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
    trendingBadge: {
      position: 'absolute',
      top: 6,
      left: 6,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 3,
      backgroundColor: 'rgba(0,0,0,0.55)',
      borderRadius: t.radius.pill,
      paddingHorizontal: 8,
      paddingVertical: 3,
    },
    typeTag: {
      position: 'absolute',
      bottom: 6,
      right: 6,
      backgroundColor: 'rgba(0,0,0,0.55)',
      borderRadius: t.radius.sm,
      paddingHorizontal: 6,
      paddingVertical: 2,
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
