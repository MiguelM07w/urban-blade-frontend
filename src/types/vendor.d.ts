// Declaraciones mínimas para librerías sin tipos propios.

declare module 'jpeg-js' {
  export interface RawImageData {
    width: number;
    height: number;
    data: Uint8Array; // RGBA
  }
  export interface DecodeOptions {
    useTArray?: boolean;
    formatAsRGBA?: boolean;
    maxMemoryUsageInMB?: number;
    maxResolutionInMP?: number;
  }
  export function decode(data: Uint8Array | ArrayBuffer, opts?: DecodeOptions): RawImageData;
  export function encode(imgData: { data: Uint8Array; width: number; height: number }, quality?: number): {
    data: Uint8Array;
    width: number;
    height: number;
  };
}

declare module 'base64-js' {
  export function toByteArray(b64: string): Uint8Array;
  export function fromByteArray(bytes: Uint8Array): string;
  export function byteLength(b64: string): number;
}
