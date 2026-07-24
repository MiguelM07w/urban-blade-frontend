import React from 'react';
import { ScrollView, View, type ViewStyle } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';
import { AppText, GradientBackground, IconButton } from '@/components';
import { useTheme } from '@/theme';

interface Props {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
  right?: React.ReactNode;
  onBack?: () => void;
  scroll?: boolean;
  edges?: Edge[];
  contentStyle?: ViewStyle;
}

/** Pantalla base de admin: fondo con halo dorado + título opcional. */
export function AdminScreen({
  children,
  title,
  subtitle,
  right,
  onBack,
  scroll = true,
  edges = ['top', 'bottom'],
  contentStyle,
}: Props) {
  const theme = useTheme();
  const pad = { padding: theme.spacing.lg };

  const header = title ? (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: theme.spacing.sm,
        marginBottom: theme.spacing.lg,
      }}
    >
      {onBack ? <IconButton icon="chevronBack" variant="soft" size={40} onPress={onBack} /> : null}
      <View style={{ flex: 1 }}>
        <AppText variant="display" style={{ fontSize: onBack ? 24 : 30 }}>
          {title}
        </AppText>
        {subtitle ? (
          <AppText variant="caption" muted style={{ marginTop: 2 }}>
            {subtitle}
          </AppText>
        ) : null}
      </View>
      {right}
    </View>
  ) : null;

  return (
    <GradientBackground>
      <SafeAreaView edges={edges} style={{ flex: 1 }}>
        <StatusBar style={theme.isDark ? 'light' : 'dark'} />
        {scroll ? (
          <ScrollView
            contentContainerStyle={[{ flexGrow: 1 }, pad, contentStyle]}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {header}
            {children}
          </ScrollView>
        ) : (
          <View style={[{ flex: 1 }, pad, contentStyle]}>
            {header}
            {children}
          </View>
        )}
      </SafeAreaView>
    </GradientBackground>
  );
}
