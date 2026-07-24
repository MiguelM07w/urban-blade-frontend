import { Platform } from 'react-native';
import Constants, { ExecutionEnvironment } from 'expo-constants';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';

// ─────────────────────────────────────────────────────────────────────────────
// Notificaciones push
//
// El backend usa Firebase Cloud Messaging (FCM) directamente, por lo que necesita
// el TOKEN NATIVO del dispositivo (token FCM en Android / APNs en iOS), no un token
// de Expo Push. Por eso usamos `getDevicePushTokenAsync()`.
//
// Requisitos para que la ENTREGA sea real:
//   1. Un *development build* (o build de producción). En Expo Go SDK 54 no se pueden
//      obtener tokens push nativos → aquí devolvemos null y no pasa nada.
//   2. `google-services.json` (Android) configurado en app.json (android.googleServicesFile)
//      y, para iOS, credenciales APNs vía EAS.
//   3. Credenciales de Firebase configuradas en el backend (aún pendientes).
//
// Todo el módulo "falla suave": si algo no está listo, no rompe la app.
// ─────────────────────────────────────────────────────────────────────────────

let configured = false;

/** Indica si corremos dentro de Expo Go (donde el push nativo no está disponible). */
export function isExpoGo(): boolean {
  return Constants.executionEnvironment === ExecutionEnvironment.StoreClient;
}

/** Configura el manejador de notificaciones y el canal de Android (una sola vez). */
export function configureNotifications() {
  if (configured) return;
  configured = true;

  // Cómo se muestran las notificaciones cuando la app está en primer plano.
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: false,
      shouldSetBadge: false,
    }),
  });

  // Android exige un canal para poder mostrar notificaciones.
  if (Platform.OS === 'android') {
    Notifications.setNotificationChannelAsync('default', {
      name: 'General',
      importance: Notifications.AndroidImportance.DEFAULT,
      lightColor: '#C79A3B',
    }).catch(() => {});
  }
}

/** projectId de EAS (lo escribe `eas init`). Solo se usa para el fallback de Expo Push. */
function getProjectId(): string | undefined {
  return Constants.expoConfig?.extra?.eas?.projectId ?? Constants.easConfig?.projectId;
}

/**
 * Devuelve el token push que se enviará al backend como `fcmToken`, o null si no
 * está disponible (Expo Go / simulador / sin permiso / FCM no configurado).
 *
 * Estrategia:
 *   1. Token NATIVO del dispositivo (FCM en Android) — lo que el backend FCM espera.
 *   2. Fallback: token de Expo Push (por si el backend llegara a soportarlo).
 */
export async function getPushToken(): Promise<string | null> {
  // El push solo funciona en dispositivos físicos.
  if (!Device.isDevice) return null;
  // En Expo Go no se puede obtener el token nativo (removido en SDK 54).
  if (isExpoGo()) return null;

  // Pedir permiso si aún no está concedido.
  const existing = await Notifications.getPermissionsAsync();
  let status = existing.status;
  if (status !== 'granted') {
    const req = await Notifications.requestPermissionsAsync();
    status = req.status;
  }
  if (status !== 'granted') return null;

  // 1) Token nativo (FCM/APNs) — el que necesita el backend.
  try {
    const deviceToken = await Notifications.getDevicePushTokenAsync();
    if (deviceToken?.data) return String(deviceToken.data);
  } catch {
    // FCM aún no configurado en el build nativo → intentamos el fallback.
  }

  // 2) Fallback: token de Expo Push.
  try {
    const projectId = getProjectId();
    const expoToken = await Notifications.getExpoPushTokenAsync(
      projectId ? { projectId } : undefined,
    );
    return expoToken.data;
  } catch {
    return null;
  }
}

/** Suscribe un handler que se dispara cuando el usuario toca una notificación. */
export function addNotificationResponseListener(
  handler: (data: Record<string, unknown>) => void,
): Notifications.Subscription {
  return Notifications.addNotificationResponseReceivedListener((response) => {
    handler(response.notification.request.content.data ?? {});
  });
}

/**
 * Dispara una notificación LOCAL para un mensaje de chat entrante. Las notificaciones
 * locales sí funcionan en Expo Go (a diferencia del push remoto). Al tocarla, el listener
 * de respuesta (usePush) navega al chat usando `conversationId`.
 */
export async function notifyNewMessage(opts: {
  conversationId: string;
  body?: string;
  title?: string;
}) {
  configureNotifications();
  try {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: opts.title ?? 'Nuevo mensaje 💬',
        body: opts.body?.trim() || 'Tienes un mensaje nuevo',
        data: { conversationId: opts.conversationId },
      },
      trigger: null, // inmediata
    });
  } catch {
    // no-op
  }
}
