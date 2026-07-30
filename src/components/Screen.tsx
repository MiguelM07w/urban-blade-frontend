import React, { createContext, useContext } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';
import { useTheme } from '@/theme';
import { RoleBackground } from './RoleBackground';

// Marca que la pantalla está dentro de un rol con fondo decorativo (cliente/barbero).
const RoleSurfaceContext = createContext(false);
export function RoleSurface({ children }: { children: React.ReactNode }) {
  return <RoleSurfaceContext.Provider value={true}>{children}</RoleSurfaceContext.Provider>;
}

interface Props {
  children: React.ReactNode;
  scroll?: boolean;
  padded?: boolean;
  edges?: Edge[];
  keyboardAvoiding?: boolean;
  /** Fondo decorativo por rol propio de la pantalla (p. ej. auth, fuera de un RoleSurface). */
  gradient?: boolean;
  /** Fuerza fondo sólido aunque esté dentro de un RoleSurface (p. ej. el chat). */
  opaque?: boolean;
  /** Fondo personalizado (se dibuja detrás del contenido; p. ej. la landing). */
  backgroundNode?: React.ReactNode;
  contentContainerStyle?: ViewStyle;
  style?: ViewStyle;
}

export function Screen({
  children,
  scroll = false,
  padded = true,
  edges = ['top', 'bottom'],
  keyboardAvoiding = false,
  gradient = false,
  opaque = false,
  backgroundNode,
  contentContainerStyle,
  style,
}: Props) {
  const theme = useTheme();
  const underRoleSurface = useContext(RoleSurfaceContext);
  const pad = padded ? { padding: theme.spacing.lg } : null;

  // El fondo (opaco) llena el área de contenido; el encabezado tiene su propio color acrílico.
  const showRoleBg = gradient || (underRoleSurface && !opaque);
  const bgNode = backgroundNode ?? (showRoleBg ? <RoleBackground animated={underRoleSurface} /> : null);

  const body = scroll ? (
    <ScrollView
      style={styles.flex}
      contentContainerStyle={[{ flexGrow: 1 }, pad, contentContainerStyle]}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      {children}
    </ScrollView>
  ) : (
    <View style={[styles.flex, pad, contentContainerStyle]}>{children}</View>
  );

  return (
    <SafeAreaView
      edges={edges}
      style={[styles.flex, { backgroundColor: bgNode ? 'transparent' : theme.colors.background }, style]}
    >
      {bgNode}
      <StatusBar style={theme.isDark ? 'light' : 'dark'} />
      {keyboardAvoiding ? (
        // behavior: undefined en Android deja que el SO decida, y con edge-to-edge
        // (activo en app.json) a veces no encoge la ScrollView al abrir el teclado —
        // el scroll se queda "sin movimiento" aunque haya campos tapados debajo.
        // 'height' fuerza a este contenedor a encogerse, así la ScrollView de adentro
        // sí tiene espacio de sobra para desplazarse hasta el campo enfocado.
        <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
          {body}
        </KeyboardAvoidingView>
      ) : (
        body
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
});
