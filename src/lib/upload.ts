import { client } from '@/api/client';
import type { ApiResponse, UploadResult } from '@/types';

// Uploads a local image URI (from expo-image-picker / expo-camera) to the backend,
// which stores it on Cloudinary and returns { url, publicId }. Goes through the main
// axios instance so it gets the bearer token + auto-refresh.
export async function uploadImage(uri: string, folder?: string): Promise<UploadResult> {
  const name = uri.split('/').pop() || `photo-${Date.now()}.jpg`;
  const ext = (/\.(\w+)$/.exec(name)?.[1] || 'jpg').toLowerCase();
  const type =
    ext === 'png'
      ? 'image/png'
      : ext === 'webp'
        ? 'image/webp'
        : ext === 'gif'
          ? 'image/gif'
          : 'image/jpeg';

  const form = new FormData();
  // React Native's FormData accepts this file descriptor shape.
  form.append('file', { uri, name, type } as unknown as Blob);

  const res = await client.post<ApiResponse<UploadResult>>('/uploads/image', form, {
    params: folder ? { folder } : undefined,
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return res.data.data;
}
