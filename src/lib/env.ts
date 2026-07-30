// Central env access. Never hardcode the API URL elsewhere — read it from here.
//
// EXPO_PUBLIC_API_URL must point to a host reachable FROM THE DEVICE:
//   - iOS simulator:            http://localhost:3000/api
//   - Android emulator:         http://10.0.2.2:3000/api
//   - Physical device (Expo Go): http://<your-LAN-IP>:3000/api  (e.g. 192.168.1.20)

const DEFAULT_API_URL = 'http://localhost:3000/api';

export const API_URL: string =
  process.env.EXPO_PUBLIC_API_URL?.replace(/\/+$/, '') || DEFAULT_API_URL;

// The Socket.IO chat namespace lives at the SAME origin without the `/api` prefix.
// e.g. http://host:3000/api -> http://host:3000
export const WS_BASE_URL: string = API_URL.replace(/\/api$/, '');

// ─────────────────────────────────────────────────────────────────────────────
// Google Sign-In (@react-native-google-signin/google-signin — requiere development
// build, no funciona en Expo Go). El backend espera un `idToken` de Google
// (POST /auth/google). Necesitas crear credenciales OAuth en Google Cloud Console:
//   - EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID: OAuth Client tipo "Web" (obligatorio — es el
//     que el backend usa para validar el `aud` del idToken, y el que arma el idToken
//     en ambas plataformas).
//   - EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID: OAuth Client tipo "iOS" (opcional en Android;
//     recomendado en iOS). Su valor "al revés" (com.googleusercontent.apps.XXXX) va
//     además como `iosUrlScheme` en el plugin de app.json.
//   - Android NO necesita un Client ID propio aquí: Google Play Services lo resuelve
//     con el SHA-1 del keystore + el package registrados como Client tipo "Android"
//     en Google Cloud Console.
// ─────────────────────────────────────────────────────────────────────────────
export const GOOGLE_WEB_CLIENT_ID: string = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID ?? '';
export const GOOGLE_IOS_CLIENT_ID: string = process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID ?? '';
export const GOOGLE_ENABLED: boolean = !!GOOGLE_WEB_CLIENT_ID;

// ─────────────────────────────────────────────────────────────────────────────
// Stripe (pago con tarjeta). La Publishable Key (pk_...) es PÚBLICA; la secreta va
// solo en el backend. Sin esta key, el pago con tarjeta degrada elegante (deshabilitado).
// ─────────────────────────────────────────────────────────────────────────────
export const STRIPE_PUBLISHABLE_KEY: string = process.env.EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY ?? '';
export const STRIPE_ENABLED: boolean = /^pk_/.test(STRIPE_PUBLISHABLE_KEY);
