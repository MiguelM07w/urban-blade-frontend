// Gradientes de marca (para expo-linear-gradient). El tipo coincide con la prop
// `colors` de LinearGradient (mínimo dos colores).

export interface ThemeGradients {
  gold: readonly [string, string, ...string[]];
  goldSoft: readonly [string, string, ...string[]];
  hero: readonly [string, string, ...string[]];
  sheen: readonly [string, string, ...string[]];
  dark: readonly [string, string, ...string[]];
}

export function buildGradients(isDark: boolean): ThemeGradients {
  return {
    // Dorado principal (botones, acentos).
    gold: ['#E7C874', '#C79A3B', '#9E7526'],
    // Dorado tenue para fondos/halos.
    goldSoft: isDark
      ? ['rgba(199,154,59,0.22)', 'rgba(199,154,59,0.03)']
      : ['rgba(199,154,59,0.18)', 'rgba(199,154,59,0.02)'],
    // Fondo tipo "hero" (encabezados destacados).
    hero: isDark ? ['#2A2A33', '#16161B', '#0B0B0D'] : ['#FFFFFF', '#F3F1EA', '#EAE5DB'],
    // Brillo sutil superior en tarjetas.
    sheen: isDark
      ? ['rgba(255,255,255,0.06)', 'rgba(255,255,255,0)']
      : ['rgba(255,255,255,0.7)', 'rgba(255,255,255,0)'],
    // Oscuro sólido de marca.
    dark: ['#1C1C22', '#0B0B0D'],
  };
}
