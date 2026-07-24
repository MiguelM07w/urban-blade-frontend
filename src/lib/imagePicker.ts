import * as ImagePicker from 'expo-image-picker';

export interface PickResult {
  uri: string | null;
  permissionDenied: boolean;
}

const SQUARE: [number, number] = [1, 1];

export async function pickFromLibrary(square = true): Promise<PickResult> {
  const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!perm.granted) return { uri: null, permissionDenied: true };
  const res = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsEditing: true,
    aspect: square ? SQUARE : undefined,
    quality: 0.7,
  });
  if (res.canceled) return { uri: null, permissionDenied: false };
  return { uri: res.assets[0]?.uri ?? null, permissionDenied: false };
}

export async function takePhoto(front = false, square = true): Promise<PickResult> {
  const perm = await ImagePicker.requestCameraPermissionsAsync();
  if (!perm.granted) return { uri: null, permissionDenied: true };
  const res = await ImagePicker.launchCameraAsync({
    allowsEditing: true,
    aspect: square ? SQUARE : undefined,
    quality: 0.7,
    cameraType: front ? ImagePicker.CameraType.front : ImagePicker.CameraType.back,
  });
  if (res.canceled) return { uri: null, permissionDenied: false };
  return { uri: res.assets[0]?.uri ?? null, permissionDenied: false };
}
