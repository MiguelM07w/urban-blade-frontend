import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import { decode as jpegDecode } from 'jpeg-js';
import { toByteArray } from 'base64-js';
import type { TensorflowModel } from 'react-native-fast-tflite';
import type { FaceType, HairType } from '@/types';
import { isExpoGo } from '@/lib/notifications';

// ─────────────────────────────────────────────────────────────────────────────
// Detección de rostro/cabello ON-DEVICE (TensorFlow Lite vía react-native-fast-tflite)
//
// El backend solo recibe { faceType, hairType } ya detectados. Aquí corremos el modelo
// en el dispositivo a partir de la selfie. Todo está protegido: si el modelo no está
// disponible o algo falla, `detectFaceAndHair` devuelve null y la pantalla de IA cae a
// la SELECCIÓN ASISTIDA (el usuario elige a mano). La app nunca se rompe.
//
// ACTIVACIÓN:
//   1. Coloca tu modelo real en assets/models/face-hair.tflite (ver ese README).
//   2. Pon MODEL_ENABLED = true.
//   3. Compila un development build (la parte nativa de TFLite no existe en Expo Go).
// ─────────────────────────────────────────────────────────────────────────────

/** Interruptor maestro: déjalo en false hasta tener el modelo real + development build. */
const MODEL_ENABLED = false;

/** Tamaño de entrada del modelo (lado del cuadrado). Ajusta a tu modelo. */
const INPUT_SIZE = 224;

/** Normalización de píxeles esperada por el modelo. */
const NORMALIZE: 'zero_to_one' | 'minus_one_to_one' = 'zero_to_one';

/** Orden de etiquetas de salida del modelo (argmax → etiqueta). Ajusta a tu modelo. */
const FACE_LABELS: FaceType[] = [
  'ovalado',
  'redondo',
  'cuadrado',
  'rectangular',
  'diamante',
  'corazon',
];
const HAIR_LABELS: HairType[] = ['liso', 'ondulado', 'rizado', 'muy_rizado'];

export interface FaceHairResult {
  faceType: FaceType;
  hairType: HairType;
}

/** True si la inferencia on-device puede intentarse (modelo activado y fuera de Expo Go). */
export function isOnDeviceAvailable(): boolean {
  return MODEL_ENABLED && !isExpoGo();
}

// El modelo se carga una sola vez; cacheamos incluso el fallo para no reintentar en bucle.
let modelPromise: Promise<TensorflowModel | null> | null = null;

function loadModel(): Promise<TensorflowModel | null> {
  if (!modelPromise) {
    modelPromise = (async () => {
      try {
        // require perezoso: nunca importamos el módulo nativo en Expo Go.
        const { loadTensorflowModel } =
          require('react-native-fast-tflite') as typeof import('react-native-fast-tflite');
        // El placeholder existe para que el bundler resuelva este require; reemplázalo
        // por el modelo real (ver assets/models/README.md). `[]` = delegate CPU por defecto.
        return await loadTensorflowModel(require('../../../assets/models/face-hair.tflite'), []);
      } catch {
        return null;
      }
    })();
  }
  return modelPromise;
}

/** Redimensiona la selfie y la convierte en un Float32Array [1, H, W, 3] normalizado. */
async function preprocess(uri: string): Promise<Float32Array> {
  // 1) Redimensionar a INPUT_SIZE×INPUT_SIZE y obtener JPEG en base64.
  const context = ImageManipulator.manipulate(uri).resize({
    width: INPUT_SIZE,
    height: INPUT_SIZE,
  });
  const rendered = await context.renderAsync();
  const image = await rendered.saveAsync({ format: SaveFormat.JPEG, base64: true, compress: 1 });

  // 2) base64 → bytes JPEG → píxeles RGBA.
  const bytes = toByteArray(image.base64 ?? '');
  const { data } = jpegDecode(bytes, { useTArray: true }); // RGBA, longitud = W*H*4

  // 3) RGBA → Float32Array RGB normalizado.
  const input = new Float32Array(INPUT_SIZE * INPUT_SIZE * 3);
  let j = 0;
  for (let i = 0; i < data.length; i += 4) {
    input[j++] = normalize(data[i]); // R
    input[j++] = normalize(data[i + 1]); // G
    input[j++] = normalize(data[i + 2]); // B
    // se ignora el canal alfa (data[i + 3])
  }
  return input;
}

function normalize(value: number): number {
  return NORMALIZE === 'minus_one_to_one' ? value / 127.5 - 1 : value / 255;
}

function argmax(arr: ArrayLike<number>): number {
  let best = 0;
  for (let i = 1; i < arr.length; i++) {
    if (arr[i] > arr[best]) best = i;
  }
  return best;
}

/** Corre el modelo y mapea las salidas a las etiquetas de rostro/cabello. */
function runInference(model: TensorflowModel, input: Float32Array): FaceHairResult | null {
  // fast-tflite trabaja con ArrayBuffer[]: pasamos el buffer del tensor de entrada
  // y leemos las salidas como Float32Array.
  const outputs = model.runSync([input.buffer as ArrayBuffer]);
  if (!outputs || outputs.length === 0) return null;

  // Caso por defecto: DOS salidas (rostro y cabello). Si tu modelo usa una sola salida
  // combinada o dos modelos, ajusta este bloque.
  let faceScores: Float32Array;
  let hairScores: Float32Array;
  if (outputs.length >= 2) {
    faceScores = new Float32Array(outputs[0]);
    hairScores = new Float32Array(outputs[1]);
  } else {
    // Una sola salida: se asume [ ...FACE_LABELS, ...HAIR_LABELS ].
    const flat = new Float32Array(outputs[0]);
    faceScores = flat.slice(0, FACE_LABELS.length);
    hairScores = flat.slice(FACE_LABELS.length, FACE_LABELS.length + HAIR_LABELS.length);
  }

  const faceType = FACE_LABELS[argmax(faceScores)];
  const hairType = HAIR_LABELS[argmax(hairScores)];
  if (!faceType || !hairType) return null;
  return { faceType, hairType };
}

/**
 * Detecta tipo de rostro y cabello a partir de una selfie local.
 * Devuelve null si el modelo no está disponible o si ocurre cualquier error
 * (la pantalla de IA usará entonces la selección asistida).
 */
export async function detectFaceAndHair(uri: string): Promise<FaceHairResult | null> {
  if (!isOnDeviceAvailable()) return null;
  try {
    const model = await loadModel();
    if (!model) return null;
    const input = await preprocess(uri);
    return runInference(model, input);
  } catch {
    return null;
  }
}
