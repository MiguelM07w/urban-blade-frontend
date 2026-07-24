# Urban Blade — App móvil (Expo SDK 54)

Cliente móvil de la barbería **Urban Blade**. Consume la API REST + WebSocket (NestJS)
existente. Construido con Expo SDK 54, TypeScript estricto, Expo Router, TanStack Query,
Zustand, Axios, Socket.IO y Stripe (`@stripe/stripe-react-native`).

Los **tres roles** están completos y en uso:

- **Cliente:** landing pública, auth (email + Google), inicio con corte del mes / barbero
  del día / promociones / tienda, reserva guiada de citas (rediseñada, 4 pasos), mis citas,
  chat en tiempo real, recomendador de estilo por IA, tienda de productos + carrito + compra
  para recoger en el local (efectivo o tarjeta), fila virtual (walk-in), pagos (tarjeta con
  Stripe real de 2 pasos), recibos/tickets, fidelización, trust score, notificaciones, perfil.
- **Barbero:** agenda día/semana/mes con cambio de estado de citas, registro de atención
  directa (walk-in) y cobro del servicio, fila virtual del local, métricas, gestión de
  portafolio y horario, chat con clientes, notificaciones.
- **Admin:** panel con métricas, gestión de servicios/productos/promociones/cupones/barberos
  (barbero del día)/usuarios, pedidos de la tienda (venta en mostrador, marcar listo/entregado),
  fila virtual, pagos (historial + reembolsos), configuración de la barbería, envío de avisos
  (broadcast), bandeja de mensajes de contacto, reportes con exportación CSV.

UI: sistema de diseño propio (barbería oscura + dorado), fondos animados por rol
(Reanimated), componentes propios por módulo (ver `src/features/*`), iconos
(`@expo/vector-icons`) y degradados (`expo-linear-gradient`).

## Requisitos

- Node 18+ y una app **Expo Go** en tu teléfono, o un emulador Android / simulador iOS.
- El **backend corriendo y sembrado** (`pnpm seed`) y accesible desde el dispositivo.
- (Opcional, para pagos con tarjeta) una cuenta de **Stripe** en modo test.

## Configuración

1. Copia `.env.example` a `.env` y ajusta la URL de la API. Debe ser accesible **desde el
   dispositivo** (no `localhost` en un teléfono físico):

   ```
   # iOS simulator:     http://localhost:3000/api
   # Android emulator:  http://10.0.2.2:3000/api
   # Teléfono físico:   http://<IP-LAN>:3000/api   (ej. 192.168.1.20)
   EXPO_PUBLIC_API_URL=http://localhost:3000/api
   ```

2. Instala dependencias:

   ```bash
   npm install
   ```

3. Arranca:

   ```bash
   npx expo start
   ```

   Escanea el QR con Expo Go, o pulsa `a` (Android) / `i` (iOS).

   > El pago con tarjeta (Stripe) requiere un **development build** (módulo nativo, no
   > funciona en Expo Go) — ver la sección de abajo. Sin él, el resto de la app funciona
   > igual y el cobro con tarjeta se oculta con degradación elegante (el efectivo lo
   > registra el staff igual).

### Credenciales de prueba (seed)

| Rol     | Email                     | Password      |
| ------- | ------------------------- | ------------- |
| Cliente | `client@urbanblade.com`   | `Password123` |
| Barbero | `barber@urbanblade.com`   | `Password123` |
| Admin   | `admin@urbanblade.com`    | `Password123` |

## Variables de entorno (`.env`)

| Variable | Requerida | Para qué |
| --- | --- | --- |
| `EXPO_PUBLIC_API_URL` | Sí | Base de la API REST (con `/api`). |
| `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID` | No | Google Sign-In (Client ID tipo "Web"; da el `id_token`). |
| `EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID` / `_ANDROID_CLIENT_ID` | No | Google Sign-In en dev/prod build nativo. |
| `EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY` | No | Pago con tarjeta (`pk_test_...` / `pk_live_...`). Sin ella, solo efectivo. |

## Arquitectura

```
app/                       Rutas (Expo Router) — pantallas delgadas
  index.tsx                Landing público (qué es / quiénes somos / servicios / contacto)
  (auth)/                  login, register, forgot/reset password
  (client)/                Stack con guard de auth + push + fondo animado del rol
    (tabs)/                Inicio · Reservar · Mis citas · Chat · Estilo IA · Perfil
    service/[id], barber/[id], store/, cart, orders/, queue, chat/, profile/, loyalty,
    trust-score, location
  (barber)/
    (tabs)/                Agenda · Fila · Métricas · Chat · Perfil
    chat/, notifications
  (admin)/
    (tabs)/                Panel · Gestión · Fila · Chat · Ajustes
    services/, products/, promotions/, coupons/, barbers/, users/, reports/, orders,
    payments, contact/, chat/, notifications
src/
  api/client.ts            Axios: bearer + refresh 401 (single-flight) + desempaqueta ApiResponse
  api/endpoints/            Funciones tipadas por dominio (auth, catalog, appointments, queue,
                            gallery, orders, engagement/payments, chat, admin, contact, config…)
  hooks/                    Hooks de React Query por dominio
  features/                 UI compuesta por módulo, NO genérica (booking, queue, orders,
                            payments, walkin, notifications, chat, admin, home, pricing…)
  stores/                   Zustand: auth (secure-store) y carrito de la tienda
  lib/                      env, secureStore, queryClient/keys, socket, upload, notifications, format
  types/                    ApiResponse, enums, entidades, DTOs
  components/               UI base reutilizable (Screen, Button, Input, Card, Select, Toast, …)
  theme/                    Design system: paleta oscura + dorado, 3 temas por rol
  styles/                   StyleSheets independientes por pantalla (la "carpeta css")
```

### Notas de diseño

- **3 temas globales por rol** (`src/theme/roles.ts`): cambian fondo + tipografía; el resto
  del sistema (acento dorado, componentes) es compartido. Soporta claro/oscuro.
- **Fondo animado por rol** (`src/components/RoleBackground.tsx`, Reanimated): seda dorada
  para cliente, franjas diagonales para barbero, retícula de datos para admin.
- **Estilos independientes** en `src/styles/*.styles.ts` (factories `make…Styles(theme)`),
  aplicados con `useThemedStyles`. Los módulos más recientes (`src/features/*`) usan
  componentes propios con estilos inline encapsulados en cada archivo.
- Toda respuesta se desempaqueta de `ApiResponse<T>`; los errores muestran el `message` del
  backend vía toasts.
- Los pagos con tarjeta **nunca** dan el cobro por confirmado con la respuesta del
  `PaymentSheet` de Stripe: siempre hacen *polling* de `GET /payments/:id` hasta ver
  `status: "pagado"` (la fuente de verdad es el webhook del backend).

## Módulos por rol (resumen funcional)

- **Reservar cita:** flujo guiado de 4 pasos (servicio → barbero → fecha/hora → confirmar)
  con cotización de promociones/cupón en vivo, trust score, tiempo de espera.
- **Fila virtual (walk-in):** un cliente sin cita se une y ve su posición/espera estimada; el
  staff la gestiona (llamar, atender, agregar invitado, registrar atención directa).
- **Tienda + pedidos (BOPIS):** catálogo con carrito, compra para recoger en el local
  (efectivo al recoger o tarjeta por adelantado), venta rápida en mostrador para el staff.
- **Pagos:** efectivo (staff) y tarjeta (Stripe, `PaymentSheet` + confirmación por webhook),
  historial y reembolsos (admin).
- **Notificaciones:** bandeja por rol con ícono/ruta según `type` (recordatorios, tickets,
  fila, pedidos, avisos al admin, chat, etc.), campana con contador de no leídas.
- **Galería:** feed público de cortes del catálogo + trabajos de barberos, filtrable.
- **IA:** selfie + selección asistida de tipo de rostro/cabello → recomendaciones; con
  clasificador on-device opcional (ver más abajo).

## En Expo Go vs Development Build

La mayoría de la app corre en **Expo Go**. Tres funciones necesitan un
**development build** (ver la siguiente sección) para ser reales:

- **Pago con tarjeta (Stripe):** `@stripe/stripe-react-native` es un módulo nativo — el
  botón de tarjeta se oculta automáticamente en Expo Go / sin `EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY`
  (degradación elegante); el efectivo funciona siempre.
- **Push notifications:** el registro del token nativo FCM (`getDevicePushTokenAsync` →
  `PATCH /users/:id/fcm-token`) ya está implementado. En Expo Go no se puede obtener el
  token (removido en SDK 54) → se omite sin romper nada. Con dev build + `google-services.json`
  + credenciales de Firebase en el backend, la entrega es real sin más cambios en el frontend.
- **Recomendador de IA on-device:** integrado con `react-native-fast-tflite`
  ([src/lib/ml/faceHairModel.ts](src/lib/ml/faceHairModel.ts)). Corre el modelo `.tflite` en el
  dispositivo y cae con elegancia a **selección asistida** si no hay modelo o falla. Se activa
  con `MODEL_ENABLED = true` + el modelo real + dev build (ver abajo).

**Google Sign-In** y **mapa nativo** también mejoran con dev build, pero ya funcionan
(stub / enlace externo) sin él.

## Development build (EAS)

Estos comandos requieren **tu cuenta de Expo** y credenciales/assets propios, así que los
corres tú. La configuración (`eas.json`, plugins, código) ya está lista.

### 1. Crear el development build

```bash
npm install -g eas-cli          # o usa: npx eas-cli@latest
eas login                       # tu cuenta de Expo
eas init                        # crea el proyecto y escribe extra.eas.projectId en app.json
eas build --profile development --platform android   # y/o ios
```

Instala el APK/IPA resultante y arranca Metro con `npx expo start --dev-client`.

### 2. Pago con tarjeta (Stripe)

1. Crea una cuenta de Stripe (modo test) y copia tu **Publishable Key** (`pk_test_...`) a
   `EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY` en `.env`.
2. El backend necesita `STRIPE_SECRET_KEY` + `STRIPE_WEBHOOK_SECRET` (ver su propio README) y
   el webhook (`/api/payments/stripe/webhook`) registrado y alcanzable — en local, con
   `stripe listen --forward-to <tu-backend>/api/payments/stripe/webhook`. Sin el webhook
   configurado, el cobro se realiza en Stripe pero el ticket nunca pasa a "pagado".
3. Recompila el development build (el SDK de Stripe es nativo).

### 3. Push real (FCM)

1. En Firebase Console crea el proyecto, descarga **`google-services.json`** (Android) y
   colócalo en la raíz.
2. En [app.json](app.json) añade dentro de `expo.android`:
   `"googleServicesFile": "./google-services.json"`.
3. iOS: sube tu **APNs key** con `eas credentials` (o el flujo de `eas build`).
4. El backend debe tener configuradas las credenciales de Firebase para **enviar**.

El token se registra solo al iniciar sesión (ver [src/hooks/usePush.ts](src/hooks/usePush.ts)).

### 4. Modelo IA on-device

1. Entrena/consigue tu clasificador `.tflite` de rostro + cabello.
2. Reemplaza el placeholder [assets/models/face-hair.tflite](assets/models/face-hair.tflite)
   por el real (ver [assets/models/README.md](assets/models/README.md) para el contrato de
   entrada/salida).
3. En [src/lib/ml/faceHairModel.ts](src/lib/ml/faceHairModel.ts) pon `MODEL_ENABLED = true` y
   ajusta `INPUT_SIZE`, `NORMALIZE`, `FACE_LABELS`, `HAIR_LABELS` a tu modelo.
4. Compila un nuevo development build (la parte nativa de TFLite no existe en Expo Go).

> Nota: este entorno de generación **no** puede ejecutar `eas login/init/build` (no es
> interactivo) ni proveer secretos/modelo/credenciales de Stripe/Firebase; por eso esos pasos
> quedan documentados para ti.

## Scripts

- `npx expo start` — servidor de desarrollo
- `npx expo start --dev-client` — servidor de desarrollo contra un development build
- `npx tsc --noEmit` — chequeo de tipos
- `npx expo-doctor` — diagnóstico del proyecto
- `npx expo export --platform android` — build de verificación (bundling) sin publicar
