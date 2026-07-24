# Modelo on-device (clasificación de rostro y cabello)

`face-hair.tflite` es un **placeholder**. Sustitúyelo por tu modelo `.tflite` real y
activa la inferencia poniendo `MODEL_ENABLED = true` en
[`src/lib/ml/faceHairModel.ts`](../../src/lib/ml/faceHairModel.ts).

## Contrato esperado (ajústalo a tu modelo)

Estos valores están en constantes al inicio de `faceHairModel.ts`; cámbialos para que
coincidan con tu modelo:

- **Entrada:** imagen `INPUT_SIZE` × `INPUT_SIZE` (por defecto 224×224), 3 canales RGB,
  `Float32Array` de forma `[1, H, W, 3]`, normalizada a `[0, 1]`
  (ver `NORMALIZE`; usa `'minus_one_to_one'` si tu modelo espera `[-1, 1]`).
- **Salida:** dos vectores de probabilidades (argmax → etiqueta):
  - Rostro → orden en `FACE_LABELS` (por defecto:
    `ovalado, redondo, cuadrado, rectangular, diamante, corazon`).
  - Cabello → orden en `HAIR_LABELS` (por defecto: `liso, ondulado, rizado, muy_rizado`).

Si tu modelo entrega **una sola salida** con ambos, o usa **dos modelos separados**,
ajusta `runInference()` en `faceHairModel.ts` (está comentado dónde hacerlo).

## Cómo se usa

1. La app toma la selfie (cámara/galería) en la pestaña **Estilo IA**.
2. Si `MODEL_ENABLED` y NO estamos en Expo Go, se redimensiona la imagen, se decodifica
   a tensor y se corre el modelo → `{ faceType, hairType }` que se pre-rellenan.
3. Si el modelo no está disponible o falla, se cae con elegancia a la **selección
   asistida** (el usuario elige rostro/cabello a mano) — la app nunca se rompe.

> La inferencia on-device requiere un *development build* (la parte nativa de TFLite no
> existe en Expo Go).
